import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const verify = Deno.env.get('WHATSAPP_VERIFY_TOKEN');
const appSecret = Deno.env.get('WHATSAPP_APP_SECRET');

async function validSignature(payload: string, signature: string | null) {
  if (!appSecret || !signature?.startsWith('sha256=')) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(appSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload)));
  const expected = `sha256=${Array.from(bytes).map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  if (expected.length !== signature.length) return false;
  let diff = 0; for (let index = 0; index < expected.length; index += 1) diff |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  return diff === 0;
}
Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === 'GET') return url.searchParams.get('hub.verify_token') === verify ? new Response(url.searchParams.get('hub.challenge') || '', { status: 200 }) : new Response('Forbidden', { status: 403 });
  if (!verify) return Response.json({ disabled: true, message: 'WhatsApp is not configured.' }, { status: 503 });
  try {
    const raw = await req.text();
    if (!await validSignature(raw, req.headers.get('x-hub-signature-256'))) return new Response('Forbidden', { status: 403 });
    const body = JSON.parse(raw); const change = body.entry?.[0]?.changes?.[0]?.value; const message = change?.messages?.[0];
    if (!message) return Response.json({ received: true });
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    await admin.from('provider_messages').upsert({ provider: 'whatsapp', external_id: message.id, direction: 'inbound', conversation_key: message.from, payload: message }, { onConflict: 'provider,external_id' });
    // Conversation orchestration intentionally stays server-side. Text/photo/voice are persisted and replied to after configured processing.
    return Response.json({ received: true });
  } catch { return Response.json({ received: false }, { status: 400 }); }
});
