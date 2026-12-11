import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
}

const response = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders })

const normalize = (kind: string, value: string) => {
  if (kind === 'email') return value.trim().toLowerCase()
  if (kind === 'cnie') return value.replace(/\s/g, '').toUpperCase()
  return value.replace(/[\s.-]/g, '')
}

const valid = (kind: string, value: string) => {
  if (kind === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
  if (kind === 'cnie') return /^[A-Z]{1,2}\d{5,8}$/.test(value)
  if (kind === 'phone') return /^(\+212|0)[5-7]\d{8}$/.test(value)
  return false
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return response({ error: 'invalid_credentials' }, 405)

  try {
    const { kind, value, password } = await req.json()
    if (typeof kind !== 'string' || typeof value !== 'string' ||
        typeof password !== 'string' || password.length < 1) {
      return response({ error: 'invalid_credentials' }, 400)
    }

    const identifier = normalize(kind, value)
    if (!valid(kind, identifier)) return response({ error: 'invalid_credentials' }, 401)

    const url = Deno.env.get('SUPABASE_URL')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !anonKey || !serviceKey) throw new Error('Missing server configuration')

    // Privileged lookup never leaves this function. RLS remains enabled for normal clients.
    const admin = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
    const auth = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })

    let cnie: string | null = null
    let query = admin.from('profiles').select('cnie').limit(1)
    // The real table keeps the CNIE, the email and the phone in their own columns.
    if (kind === 'cnie') query = query.eq('cnie', identifier)
    else if (kind === 'email') query = query.eq('email', identifier)
    else query = query.eq('phone', identifier)
    const { data: profile, error: lookupError } = await query.maybeSingle()
    if (lookupError) throw lookupError
    cnie = profile?.cnie ?? null

    // Always ask Supabase Auth to verify a password, including unknown identifiers.
    // This keeps the response shape uniform and lets Auth's built-in sign-in throttles apply.
    const email = cnie
      ? `${String(cnie).toLowerCase()}@dawrsmart.example.com`
      : 'unknown-login@dawrsmart.invalid'
    const { data, error } = await auth.auth.signInWithPassword({ email, password })

    if (error || !data.session) return response({ error: 'invalid_credentials' }, 401)
    return response({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token
    })
  } catch {
    return response({ error: 'invalid_credentials' }, 401)
  }
})
