// The last-run store: one SQLite Durable Object (RunStoreDO, exported from
// worker.ts and bound as RUNS) in place of the Workers KV namespace.
//
// Why not Workers KV: the `1m` schedule records a run every minute, 1,440
// writes a day per environment, and Workers Free allows 1,000 KV writes a day
// per ACCOUNT — stage alone would run out before the day did. A Durable
// Object's storage allows 100,000 rows written a day, and every write is
// visible to the next read (Vercel KV was Redis; Workers KV is eventually
// consistent).

export const RUN_STORE_NAME = 'runs'
export const RUN_STORE_ORIGIN = 'https://runs.internal'
export const KV_PATH = '/kv/'

/** The Durable Object's routes: GET and PUT one record, as JSON text. */
export async function runStoreFetch(
  storage: Pick<DurableObjectStorage, 'get' | 'put'>,
  request: Request
): Promise<Response> {
  const url = new URL(request.url)
  if (!url.pathname.startsWith(KV_PATH)) return new Response('not found', { status: 404 })
  const key = decodeURIComponent(url.pathname.slice(KV_PATH.length))
  if (!key) return new Response('no key', { status: 400 })
  if (request.method === 'GET') {
    const value = await storage.get<string>(`kv:${key}`)
    return value === undefined
      ? new Response('null', { status: 404, headers: { 'content-type': 'application/json' } })
      : new Response(value, { headers: { 'content-type': 'application/json' } })
  }
  if (request.method === 'PUT') {
    await storage.put(`kv:${key}`, await request.text())
    return new Response(null, { status: 204 })
  }
  return new Response('method not allowed', { status: 405 })
}

/** The one store instance for this Worker (one per environment). */
export function runStore(env: Pick<CloudflareEnv, 'RUNS'>): DurableObjectStub {
  return env.RUNS.get(env.RUNS.idFromName(RUN_STORE_NAME))
}

/** A record's address on the store. */
export function recordUrl(key: string): string {
  return `${RUN_STORE_ORIGIN}${KV_PATH}${encodeURIComponent(key)}`
}
