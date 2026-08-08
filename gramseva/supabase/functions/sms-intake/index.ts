/** SMS provider adapter. Configure provider credentials and OTP verification server-side before enabling. */
Deno.serve(async () => {
  if (!Deno.env.get('SMS_PROVIDER_API_KEY')) return Response.json({ disabled: true, message: 'SMS reporting is not configured. This channel remains unavailable until a provider and OTP verification are configured.' }, { status: 503 });
  return Response.json({ enabled: true, message: 'Configure the chosen SMS provider webhook mapping and verified sender before enabling production traffic.' }, { status: 501 });
});
