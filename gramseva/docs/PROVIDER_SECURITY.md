# Provider and secret configuration

Never place provider secrets in `VITE_*` variables. Configure `GROQ_API_KEY`, `GEMINI_API_KEY`, `BHASHINI_API_KEY`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `SMS_PROVIDER_API_KEY`, Polygon RPC/wallet secrets, and optional ZK verifier credentials only as Supabase Edge Function secrets. Each adapter returns a safe disabled response when its secret is absent.
