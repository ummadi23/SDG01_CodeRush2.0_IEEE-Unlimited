import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
Deno.serve(async (req) => {
  const token = Deno.env.get('WHATSAPP_ACCESS_TOKEN'); const phoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  if (!token || !phoneId) return Response.json({ disabled: true, message: 'WhatsApp notifications are not configured.' }, { status: 503 });
  try {
    const { to, text, complaintId, idempotencyKey } = await req.json();
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }) });
    if (!response.ok) throw new Error(await response.text());
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    await admin.from('notification_intents').upsert({ complaint_id: complaintId, channel: 'whatsapp', template_key: 'status_update', payload: { text }, status: 'sent', idempotency_key: idempotencyKey, sent_at: new Date().toISOString() }, { onConflict: 'idempotency_key' });
    return Response.json({ sent: true });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Notification failed' }, { status: 400 }); }
});
