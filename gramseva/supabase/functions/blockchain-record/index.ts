import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/** Optional Polygon anchor adapter. Until a wallet/RPC is configured, it preserves local hash-chain verification only. */
Deno.serve(async (req) => {
  try {
    const { anchorId } = await req.json(); const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    if (!Deno.env.get('POLYGON_RPC_URL') || !Deno.env.get('POLYGON_PRIVATE_KEY')) return Response.json({ anchored: false, status: 'local_verified', message: 'Polygon anchoring is disabled; the local hash chain remains verifiable.' });
    // Contract ABI/address are intentionally deployment-specific. This marks a queued anchor; a configured deployer completes the on-chain transaction.
    await admin.from('blockchain_anchors').update({ status: 'queued', network: 'polygon-amoy' }).eq('id', anchorId);
    return Response.json({ anchored: false, status: 'queued', message: 'Anchor queued for configured Polygon Amoy contract.' });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Anchor failed' }, { status: 400 }); }
});
