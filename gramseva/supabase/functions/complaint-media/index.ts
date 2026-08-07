import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const form = await request.formData();
    const complaintId = String(form.get('complaint_id') || '');
    const accessCode = form.get('access_code') ? String(form.get('access_code')) : null;
    const file = form.get('file');
    if (!complaintId || !(file instanceof File) || !file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      return Response.json({ error: 'A complaint ID and an image smaller than 10 MB are required.' }, { status: 400, headers: corsHeaders });
    }
    const authorization = request.headers.get('Authorization') || '';
    const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } } });
    const { data: allowed, error: accessError } = await userClient.rpc('can_upload_complaint_media', { p_complaint_id: complaintId, p_access_code: accessCode });
    if (accessError || !allowed) return Response.json({ error: 'You are not allowed to upload evidence for this report.' }, { status: 403, headers: corsHeaders });
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${complaintId}/${crypto.randomUUID()}-${cleanName}`;
    const { error: uploadError } = await admin.storage.from('complaint-photos').upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    return Response.json({ path }, { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Evidence upload failed.' }, { status: 500, headers: corsHeaders });
  }
});
