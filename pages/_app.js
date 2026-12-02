import '../styles/globals.css'
import Head from 'next/head'
import { SiteFooter, SiteHeader } from '../components/SiteChrome'

export default function App({ Component, pageProps }) {
  return (
    <div className="site-background min-h-screen">
      <Head>
        <link rel="icon" type="image/svg+xml" href="/images/favicon-gold.svg" />
      </Head>
      <div>
        <SiteHeader />
        <Component {...pageProps} />
        <SiteFooter />
      </div>
    </div>
  )
}
