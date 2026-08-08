// Node.js script — run with: node create-dept-worker.js
const fetch = require('node-fetch');

const SUPABASE_URL = process.env.SUPABASE_URL; // e.g. https://xyz.supabase.co
const SERVICE_ROLE_KEY = process.env.SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Set SUPABASE_URL and SERVICE_ROLE_KEY env vars.');
  process.exit(1);
}

async function run() {
  const email = 'departmentworker@test.com';
  const password = 'password123';

  // 1) Create user via Admin API
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: 'department_worker' }
    }),
  });

  const body = await res.json();
  if (!res.ok) {
    console.error('Admin API error:', res.status, body);
    // If response body is empty or generic, also print raw text for more clues
    try {
      const raw = await res.text();
      if (raw && raw !== JSON.stringify(body)) console.error('Admin API raw response:', raw);
    } catch (e) {}
    process.exit(2);
  }
  console.log('Created user:', body.id, body.email);

  // 2) Upsert profile via SQL (use RPC or normal SQL via PostgREST)
  // We'll call PostgREST /rpc or direct SQL is simpler in the console.
  // For convenience we'll call a simple REST insert to the profiles table:
  const profile = {
    id: body.id,
    role: 'department_worker',
    full_name: 'Test Department Worker',
    language: 'en',
    is_active: true,
    department_id: null, // fetch department id next
    ward_ids: []
  };

  // fetch department id by name
  const dRes = await fetch(`${SUPABASE_URL}/rest/v1/departments?name=eq.Sanitation%20and%20Waste&select=id`, {
    headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}` }
  });
  const dBody = await dRes.json();
  if (!dRes.ok || !dBody.length) {
    console.error('Could not find department "Sanitation and Waste". Please create it or adjust name.');
    try { const raw = await dRes.text(); console.error('Departments raw response:', raw); } catch(e){}
    process.exit(3);
  }
  profile.department_id = dBody[0].id;

  // Upsert profile
  const up = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    },
    body: JSON.stringify(profile)
  });

  if (up.status === 201 || up.status === 200) {
    console.log('Profile created/updated.');
    console.log(await up.json());
  } else {
    const err = await up.text();
    console.error('Profile upsert failed:', up.status, err);
    try { const raw = await up.text(); console.error('Profile raw response:', raw); } catch(e){}
    process.exit(4);
  }

  console.log('Done. Try logging in with:', email, password);
}

run().catch((e) => { console.error(e); process.exit(99); });