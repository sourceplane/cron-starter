import type { ReactNode } from 'react'
import { Button, Link } from '@vercel/examples-ui'
import { SITE_NAME, SOURCE_URL } from '@/lib/site'

// The site's frame: a nav and a footer around every page. It replaces
// @vercel/examples-ui's Layout, whose nav carried the Vercel logo and a
// "Vercel Examples / …" trail and whose footer read "Created by ▲ Vercel".
// The shape and classes are that layout's, so the page looks the same; the
// repository link and the "Clone & Deploy" button both go to SOURCE_URL,
// which instantiating the site rewrites to the product's repository.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto h-screen flex flex-col">
      <nav className="border-b border-gray-200 py-5 relative z-20 bg-background shadow-[0_0_15px_0_rgb(0,0,0,0.1)]">
        <div className="flex items-center lg:px-6 px-8 mx-auto max-w-7xl px-14">
          <div className="flex flex-row items-center">
            <Link
              href={SOURCE_URL}
              className="font-medium text-accents-6 no-underline transition-colors duration-200 hover:text-accents-8"
              target="_blank"
              rel="noreferrer"
            >
              {SITE_NAME}
            </Link>
          </div>
          <div className="flex-1 justify-end hidden md:flex">
            <Button
              Component="a"
              href={SOURCE_URL}
              target="_blank"
              rel="noreferrer"
            >
              Clone &amp; Deploy
            </Button>
          </div>
        </div>
      </nav>
      <div className="px-8 bg-accents-0">{children}</div>
      <footer className="py-10 w-full mt-auto border-t flex items-center justify-center bg-accents-1 z-20">
        <span className="text-primary">
          Runs on Cloudflare Workers · built with{' '}
          <a
            href="https://orunbase.com"
            target="_blank"
            rel="noreferrer"
            className="font-medium underline underline-offset-4"
          >
            Orunbase
          </a>
        </span>
      </footer>
    </div>
  )
}
