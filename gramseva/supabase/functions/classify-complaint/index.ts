const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const fallback = (text: string) => {
  const value = text.toLowerCase();
  const match = /drain|sewage|nala|naali|\u0928\u093e\u0932\u0940|\u0c28\u0c3e\u0932\u093e/.test(value) ? 'sewage' : /pothole|road|\u0938\u0921\u093c\u0915/.test(value) ? 'roads' : /water|pipe|leak/.test(value) ? 'water' : 'other';
  const critical = /fire|wire|danger|accident|overflow|\u0916\u0924\u0930\u093e/.test(value);
  const confidence = match === 'other' ? 35 : 72;
  return { category: match, department: match === 'sewage' ? 'Sewage & Drainage' : match === 'roads' ? 'Roads & Infrastructure' : match === 'water' ? 'Water Supply' : 'Human Review Queue', urgency: critical ? 'critical' : match === 'other' ? 'low' : 'medium', confidence, rationale: 'Deterministic multilingual fallback', review_status: confidence < 55 ? 'needs_review' : 'auto_routed', clarification_question: confidence < 55 ? 'Please add the nearest landmark and one more detail.' : null };
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { complaintText, language = 'en', complaintId } = await req.json();
    if (!String(complaintText || '').trim()) throw new Error('Complaint text is required');
    const key = Deno.env.get('GROQ_API_KEY');
    let result = fallback(String(complaintText));
    if (key) {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: Deno.env.get('GROQ_MODEL') || 'llama-3.3-70b-versatile', temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'Return JSON only: category, department, urgency(low|medium|high|critical), confidence(0-100), rationale, clarification_question. You only suggest; low confidence must use needs_review.' }, { role: 'user', content: `Language: ${language}\nComplaint: ${complaintText}` }] }) });
      if (response.ok) { const data = await response.json(); const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}'); const confidence = Math.max(0, Math.min(100, Number(parsed.confidence || 0))); result = { ...result, ...parsed, confidence, review_status: confidence < 55 ? 'needs_review' : 'auto_routed' }; }
    }
    const provider = key ? 'groq' : 'rules';
    if (complaintId && Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')) {
      const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
      const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      await admin.from('complaint_classifications').insert({ complaint_id: complaintId, provider, category: result.category, department_name: result.department, urgency: result.urgency, confidence: result.confidence, language_code: language, rationale: result.rationale, raw_result: result });
      await admin.from('complaints').update({ ai_confidence: result.confidence, review_status: result.review_status, ai_rationale: result.rationale, clarification_question: result.clarification_question }).eq('id', complaintId);
      await admin.from('notification_intents').upsert({ complaint_id: complaintId, channel: 'in_app', template_key: result.review_status === 'needs_review' ? 'clarification_needed' : 'classification_ready', payload: result, status: 'queued', idempotency_key: `${complaintId}:classification` }, { onConflict: 'idempotency_key' });
    }
    return Response.json({ ...result, provider }, { headers: cors });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Classification failed' }, { status: 400, headers: cors }); }
});
