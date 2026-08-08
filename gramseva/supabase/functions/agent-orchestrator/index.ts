import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/** Event-driven agent coordinator. It records suggestions; staff remain accountable for every final decision. */
Deno.serve(async (req) => {
  try {
    const { complaintId, event } = await req.json();
    if (!complaintId || !event) throw new Error('complaintId and event are required');
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    if (event === 'sla_scan') await admin.rpc('escalate_overdue_complaints');
    await admin.from('notification_intents').upsert({ complaint_id: complaintId, channel: 'in_app', template_key: `agent_${event}`, payload: { event, advisory: true }, status: 'queued', idempotency_key: `${complaintId}:agent:${event}` }, { onConflict: 'idempotency_key' });
    return Response.json({ accepted: true, advisory: true });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Agent event failed' }, { status: 400 }); }
});
