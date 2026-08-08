const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { imageBase64, description = '' } = await req.json();
    if (!imageBase64) throw new Error('Image is required');
    const key = Deno.env.get('GEMINI_API_KEY');
    const fallback = { provider: 'rules', suggested_category: null, severity: null, matches_description: null, is_authentic: null, hazard_type: null, note: 'Photo saved for authorized human review. Configure GEMINI_API_KEY for optional suggestions.' };
    if (!key) return Response.json(fallback, { headers: cors });
    const prompt = `Analyze this civic complaint image. Return strict JSON: suggested_category, severity (1-5), matches_description, is_authentic, hazard_type, rationale. It is advisory only and must never reject a report. Description: ${description}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${Deno.env.get('GEMINI_MODEL') || 'gemini-2.0-flash'}:generateContent?key=${key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: imageBase64 } }] }], generationConfig: { response_mime_type: 'application/json' } }) });
    if (!response.ok) return Response.json(fallback, { headers: cors });
    const data = await response.json(); return Response.json({ ...JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text || '{}'), provider: 'gemini' }, { headers: cors });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Photo analysis failed' }, { status: 400, headers: cors }); }
});
