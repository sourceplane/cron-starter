import { getCloudflareContext } from '@opennextjs/cloudflare'
import { recordUrl, runStore } from './run-store'

// `@vercel/kv`'s `kv.set` / `kv.get` surface, so the API routes stay as
// written apart from the import. Values are JSON (Vercel KV serialised objects
// the same way); `set` answers "OK" as the Redis client did, `get` answers
// null for a missing key.
//
// The records live in the RunStoreDO Durable Object, not Workers KV: the `1m`
// schedule writes every minute, more than the free plan's 1,000 KV writes a
// day allow (lib/run-store.ts).
export const kv = {
  async set(key: string, value: unknown): Promise<'OK'> {
    const { env } = await getCloudflareContext({ async: true })
    const res = await runStore(env).fetch(recordUrl(key), { method: 'PUT', body: JSON.stringify(value) })
    if (!res.ok) throw new Error(`kv.set(${key}) answered ${res.status}`)
    return 'OK'
  },

  async get<T>(key: string): Promise<T | null> {
    const { env } = await getCloudflareContext({ async: true })
    const res = await runStore(env).fetch(recordUrl(key))
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`kv.get(${key}) answered ${res.status}`)
    return (await res.json()) as T
  },
}
