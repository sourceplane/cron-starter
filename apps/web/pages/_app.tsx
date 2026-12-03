import type { AppProps } from 'next/app'
import Head from 'next/head'
import { CloudflareWebAnalytics } from '@/components/analytics'
import Layout from '@/components/layout'
import { SITE_NAME } from '@/lib/site'

import '@vercel/examples-ui/globals.css'

function App({ Component, pageProps }: AppProps) {
  // The <title> is the site's name (lib/site.ts). The frame is the site's
  // own (components/layout.tsx): @vercel/examples-ui still supplies the
  // styles and the text, code and link components, not the Vercel chrome.
  return (
    <Layout>
      <Head>
        <title>{SITE_NAME}</title>
        <meta
          name="description"
          content="How to use Cloudflare Cron Triggers to update data at different intervals"
        />
      </Head>
      <Component {...pageProps} />
      <CloudflareWebAnalytics />
    </Layout>
  )
}

export default App
