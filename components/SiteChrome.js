import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import WhatsAppPopup from './WhatsAppPopup'

const socialLinks = [
  { name: 'Facebook', href: 'https://www.facebook.com/', image: '/images/facebook.png' },
  { name: 'Instagram', href: 'https://www.instagram.com/', image: '/images/instagram.png' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/', image: '/images/linkedin.png' },
  { name: 'X', href: 'https://x.com/', image: '/images/twitter.png' },
  { name: 'WhatsApp', href: 'https://www.whatsapp.com/', image: '/images/whatsapp.png' }
]

export function SiteHeader() {
  const [isAdmin, setIsAdmin] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setIsAdmin(window.localStorage.getItem('adminAuth') === 'true')
  }, [router.asPath])

  return (
    <header className="site-header relative z-30 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-amber-400/50 bg-black px-4 py-3 text-white shadow-lg sm:px-6 lg:px-10">
      <Link href="/" aria-label="ChrisFamous Machine World home" className="shrink-0">
        <img src="/images/logo.png" alt="ChrisFamous Logo" className="site-header-logo h-[3.3rem] w-auto sm:h-[3.6rem]" />
      </Link>
      <nav aria-label="Main navigation" className="site-header-nav order-3 flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto sm:gap-2 lg:gap-4">
        <Link href="/products" className="rounded px-2 py-2 text-xs font-semibold text-amber-400 transition hover:bg-white/10 sm:px-3 sm:text-sm">
          Products
        </Link>
        <Link href="/contact" className="rounded px-2 py-2 text-xs font-semibold text-amber-400 transition hover:bg-white/10 sm:px-3 sm:text-sm">
          Get Quote
        </Link>
        <Link href="/about" className="rounded px-2 py-2 text-xs font-semibold text-amber-400 transition hover:bg-white/10 sm:px-3 sm:text-sm">
          About Us
        </Link>
      </nav>
      <div className="site-header-actions flex shrink-0 items-center gap-2">
        <Link
          href="/cart"
          aria-label="Shopping cart"
          title="Shopping cart"
          className="rounded-full p-2 transition hover:bg-white/10"
        >
          <img src="/images/shopping-cart.png" alt="" className="site-header-cart-icon h-6 w-6 object-contain" />
        </Link>
        {isAdmin ? (
          <>
            <span className="hidden rounded-full bg-yellow-500/15 px-3 py-2 text-xs font-semibold text-yellow-200 lg:inline">Admin signed in</span>
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem('adminAuth')
                setIsAdmin(false)
                window.location.href = '/'
              }}
              className="rounded-full border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold transition hover:bg-white/20 sm:text-sm"
            >
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="rounded-full border border-amber-400 bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300 sm:text-sm">
            Login
          </Link>
        )}
      </div>
    </header>
  )
}

export function SiteFooter() {
  const [whatsAppPopupOpen, setWhatsAppPopupOpen] = useState(false)

  return (
    <>
      <footer className="site-footer border-t border-amber-400/50 bg-white/10 px-4 py-8 text-slate-200 sm:px-6 lg:px-10">
        <div className="site-footer-grid mx-auto grid max-w-screen-xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <section>
            <h2 className="mb-3 text-lg font-semibold text-amber-400">ChrisFamous Machine World</h2>
            <p className="text-sm leading-6 text-slate-300">
              Your supplier of industrial machinery and equipment for business needs.
            </p>
          </section>

          <nav aria-label="Footer navigation">
            <h2 className="mb-3 text-lg font-semibold text-amber-400">Quick links</h2>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products" className="hover:text-amber-300">Products</Link></li>
              <li><Link href="/contact" className="hover:text-amber-300">Get a quote</Link></li>
              <li><Link href="/about" className="hover:text-amber-300">About us</Link></li>
              <li><Link href="/cart" className="hover:text-amber-300">Shopping cart</Link></li>
            </ul>
          </nav>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-amber-400">Contact</h2>
            <p className="mb-3 text-sm leading-6 text-slate-300">
              Have a question? Get in touch with our team.
            </p>
            <button
              type="button"
              onClick={() => setWhatsAppPopupOpen(true)}
              className="text-sm font-semibold text-amber-400 hover:text-amber-300"
            >
              Contact us
            </button>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-amber-400">Follow us</h2>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="rounded-full transition hover:opacity-75"
                >
                  <img src={social.image} alt="" className="site-footer-social-icon h-7 w-7 object-contain" />
                </a>
              ))}
            </div>
          </section>
        </div>

        <p className="mx-auto mt-8 max-w-screen-xl border-t border-amber-400/25 pt-4 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} ChrisFamous Machine World. All rights reserved.
        </p>
      </footer>
      {whatsAppPopupOpen && (
        <WhatsAppPopup
          title="Contact us on WhatsApp"
          description="Chat with the seller for questions or a quote."
          onClose={() => setWhatsAppPopupOpen(false)}
        />
      )}
    </>
  )
}
