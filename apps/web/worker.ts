// The Worker's entry (wrangler `main`). @opennextjs/cloudflare generates a
// worker that exports only `fetch`; this re-uses that handler and adds the
// `scheduled` handler the Cron Trigger calls, the way the adapter's custom-worker
// howto describes (https://opennext.js.org/cloudflare/howtos/custom-worker).
// @ts-ignore `.open-next/worker.js` is generated at build time
import { default as handler } from './.open-next/worker.js'
import { makeScheduled } from './lib/scheduled'
import { runStoreFetch } from './lib/run-store'

// The last-run store (lib/run-store.ts, bound as RUNS): a SQLite Durable
// Object, because the every-minute schedule writes more than Workers Free's
// 1,000 KV writes a day allow.
export class RunStoreDO {
  // The runtime also passes the Worker's env; the store does not need it.
  constructor(private readonly state: DurableObjectState) {}

  fetch(request: Request): Promise<Response> {
    return runStoreFetch(this.state.storage, request)
  }
}

const worker = {
  fetch: handler.fetch,
  scheduled: makeScheduled(handler.fetch),
} satisfies ExportedHandler<CloudflareEnv>

export default worker
