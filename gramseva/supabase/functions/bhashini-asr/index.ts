const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
/** Provider adapter: Bhashini credentials and pipeline IDs stay in Edge Function secrets. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!Deno.env.get('BHASHINI_API_KEY')) return Response.json({ disabled: true, transcript: null, message: 'Bhashini is not configured. Use browser speech or typed text.' }, { headers: cors });
  // Pipeline discovery differs by the account/model assigned by Bhashini; configuration is deliberately server-side.
  return Response.json({ enabled: true, message: 'Configure BHASHINI_ASR_ENDPOINT and pipeline credentials to enable this adapter.' }, { status: 501, headers: cors });
});
