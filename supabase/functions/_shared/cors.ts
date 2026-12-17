// The app calls these functions from the browser with supabase.functions.invoke.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

/** An error the student or admin may see: `message` is Bahasa Indonesia. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

export const badRequest = () =>
  new HttpError(400, 'bad_request', 'Permintaannya tidak lengkap.')

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

/** Deno.serve handler: CORS preflight, JSON body, and errors as `{ code, message }`. */
export function handler(
  run: (body: unknown, req: Request) => Promise<unknown>,
) {
  return async (req: Request) => {
    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders })
    }
    try {
      const body: unknown = await req.json().catch(() => ({}))
      return json(await run(body, req))
    } catch (e) {
      if (e instanceof HttpError) {
        return json({ code: e.code, message: e.message }, e.status)
      }
      console.error(e)
      return json(
        {
          code: 'server_error',
          message: 'Ada gangguan. Coba lagi sebentar lagi.',
        },
        500,
      )
    }
  }
}
