import { useEffect, useState } from 'react'
import Link from 'next/link'
import Seo from '../components/Seo'
import { formatNaira } from '../lib/formatCurrency'

const flyers = [
  {
    title: 'Double-Head Piston Filling Machine',
    image: '/images/Double-Head-Piston-Filling-Machine-Banner.png'
  },
  {
    title: 'Automatic Laser Coding Machine',
    image: '/images/Automatic-Laser-Coding-Machine-Banner.png'
  },
  {
    title: '40-Ton Baling Machine',
    image: '/images/40-Ton-Baling-Machine-Efficiency-Banner.png'
  }
]

const businesses = [
  {
    name: 'B.A.D Shoez',
    description: 'We make footwear in all kinds and sizes. Step up your style with amazing feet.',
    images: ['/images/B.A.D%20shoez.jpg'],
    imageFit: 'contain',
    link: 'https://wa.me/2348053888251',
    linkLabel: 'Contact B.A.D Shoez'
  },
  {
    name: "Shally's Beauty Doll",
    description: 'Professional makeup, gele styling, wig venting, frontal closures, and training.',
    images: ['/images/shallysbeautydoll1.jpg', '/images/shallysbeautydoll2.jpg'],
    link: 'https://wa.me/234916148794',
    linkLabel: 'Chat on WhatsApp'
  },
  {
    name: 'Saintz Universe',
    description: 'With expertise in Web2 and Web3 development and design, we deliver quality projects.',
    images: ['/images/saintsuniverse1.jpg', '/images/saintsuniverse2.jpg'],
    link: 'https://saintsuniverse.vercel.app/',
    linkLabel: 'Visit Saintz Universe'
  },
  {
    name: 'Omega Xchange',
    description: 'Trade gift cards, Bitcoin, and other cryptocurrencies for cash instantly.',
    images: ['/images/omegaxchange.jpg'],
    imageFit: 'contain',
    link: 'https://omegaxchange.vercel.app/',
    linkLabel: 'Visit Omega Xchange'
  },
  {
    name: "Jenny's Pot",
    description: 'Nigerian delicacies at their best. Order food today or book us for your event.',
    images: ["/images/Jenny'spot.jpg"],
    imageFit: 'contain',
    link: 'https://wa.me/2349135072552',
    linkLabel: 'Chat on WhatsApp'
  }
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [activeFlyer, setActiveFlyer] = useState(0)
  const [activeBusiness, setActiveBusiness] = useState(null)

  useEffect(() => {
    window.Tawk_API = window.Tawk_API || {}
    window.Tawk_LoadStart = new Date()

    if (!document.getElementById('tawk-widget-script')) {
      const tawkScript = document.createElement('script')
      tawkScript.id = 'tawk-widget-script'
      tawkScript.async = true
      tawkScript.src = 'https://embed.tawk.to/69d292ea1772311c3585e4f9/1jlf8rpgk'
      tawkScript.charset = 'UTF-8'
      tawkScript.setAttribute('crossorigin', '*')
      tawkScript.onerror = () => console.error('Failed to load Tawk.to chat')
      document.head.appendChild(tawkScript)
    }

    if (!document.getElementById('wati-widget-script')) {
      const watiScript = document.createElement('script')
      watiScript.id = 'wati-widget-script'
      watiScript.type = 'text/javascript'
      watiScript.async = true
      watiScript.src = 'https://wati-integration-prod-service.clare.ai/v2/watiWidget.js?71144'
      watiScript.onload = () => {
        if (typeof window.CreateWhatsappChatWidget !== 'function') {
          console.error('WATI WhatsApp widget did not initialize')
          return
        }

        window.CreateWhatsappChatWidget({
          enabled: true,
          chatButtonSetting: {
            backgroundColor: '#00e785',
            ctaText: 'message us on whatsapp',
            borderRadius: '25',
            marginLeft: '0',
            marginRight: '40',
            marginBottom: '150',
            ctaIconWATI: false,
            position: 'right'
          },
          brandSetting: {
            brandName: 'Wati',
            brandSubTitle: 'undefined',
            brandImg: 'https://www.wati.io/wp-content/uploads/2023/04/Wati-logo.svg',
            welcomeText: 'Hi there!\nHow can I help you?',
            messageText: 'Hello, %0A I have a question about {{page_link}}',
            backgroundColor: '#00e785',
            ctaText: 'Chat with us',
            borderRadius: '25',
            autoShow: false,
            phoneNumber: '2349066049119'
          }
        })
      }
      watiScript.onerror = () => console.error('Failed to load WATI WhatsApp widget')
      document.head.appendChild(watiScript)
    }
  }, [])

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : [])
      })
      .catch((error) => {
        console.error('Failed to load products:', error)
        setProducts([])
      })
  }, [])

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveFlyer((current) => (current + 1) % flyers.length)
    }, 6000)

    return () => window.clearInterval(intervalId)
  }, [])

  useEffect(() => {
    if (!activeBusiness) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveBusiness(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeBusiness])

  const hasFeaturedSelection = products.some((product) => typeof product.featured === 'boolean')
  const featured = hasFeaturedSelection
    ? products.filter((product) => product.featured).slice(0, 8)
    : products.slice(0, 8)
  const showPreviousFlyer = () => {
    setActiveFlyer((current) => (current - 1 + flyers.length) % flyers.length)
  }
  const showNextFlyer = () => {
    setActiveFlyer((current) => (current + 1) % flyers.length)
  }

  return (
    <>
      <Seo title="Home" description="Supplier of heavy-duty industrial machinery. Browse machines, request quotes, and contact our sales team." url={`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}`} />
      <main
        className="relative min-h-screen"
      >
        <div className="min-h-screen pt-[5px]">
          <div className="mx-auto grid w-full max-w-screen-2xl grid-cols-1 gap-[5px] px-4 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
            <section
              aria-label="Promotional flyers"
              className="home-flyer-slider relative aspect-[80/27] w-full overflow-hidden rounded-lg border border-amber-400 bg-slate-950"
            >
              {flyers.map((flyer, index) => (
                <article
                  key={flyer.title}
                  aria-hidden={index !== activeFlyer}
                  className={`home-flyer-slide transition-opacity duration-700 ${
                    index === activeFlyer ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                >
                  <img className="home-flyer-banner" src={flyer.image} alt={flyer.title} />
                </article>
              ))}
              <button
                type="button"
                onClick={showPreviousFlyer}
                aria-label="Previous flyer"
                className="home-flyer-control absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-2xl text-white backdrop-blur-sm transition hover:bg-black/70 sm:left-6"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={showNextFlyer}
                aria-label="Next flyer"
                className="home-flyer-control absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-2xl text-white backdrop-blur-sm transition hover:bg-black/70 sm:right-6"
              >
                ›
              </button>
              <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                {flyers.map((flyer, index) => (
                  <button
                    key={flyer.title}
                    type="button"
                    onClick={() => setActiveFlyer(index)}
                    aria-label={`Show flyer ${index + 1}`}
                    aria-current={index === activeFlyer ? 'true' : undefined}
                    className={`h-3 w-3 rounded-full border border-white transition ${
                      index === activeFlyer ? 'bg-white' : 'bg-black/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </section>
            <aside aria-label="Promotional GIFs" className="home-gif-section aspect-[80/27] grid w-full grid-cols-3 gap-[4px] overflow-hidden rounded-lg border border-amber-400 bg-slate-950 lg:aspect-[80/63] lg:min-h-0 lg:grid-cols-2 lg:grid-rows-2 lg:self-start">
              <div className="aspect-square overflow-hidden rounded-md lg:col-span-2 lg:aspect-auto lg:flex lg:min-h-0 lg:items-center lg:justify-center">
                <img src="/images/gif1.gif" alt="Promotional animation 1" className="h-full w-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden rounded-md lg:aspect-auto lg:flex lg:min-h-0 lg:items-center lg:justify-center">
                <img src="/images/gif2.gif" alt="Promotional animation 2" className="h-full w-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden rounded-md lg:aspect-auto lg:flex lg:min-h-0 lg:items-center lg:justify-center">
                <img src="/images/gif3.gif" alt="Promotional animation 3" className="h-full w-full object-cover" />
              </div>
            </aside>
          </div>

          <div className="mx-auto w-full max-w-screen-2xl p-4 text-white sm:p-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 lg:items-stretch">
              <section className="home-all-products rounded-3xl border border-amber-400 bg-white/10 p-4 text-left shadow-xl shadow-black/20 sm:p-6 lg:relative lg:col-span-1 lg:overflow-hidden">
                <h2 className="mb-4 text-center text-xl font-semibold text-amber-400 sm:text-2xl">All Products</h2>
                {products.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-slate-950/20 p-4 text-center text-slate-200">
                    Loading products...
                  </div>
                ) : (
                  <div className="home-all-products-list flex flex-col gap-3 lg:absolute lg:inset-x-6 lg:bottom-6 lg:top-20 lg:overflow-y-auto lg:pr-2">
                    {products.map((p) => (
                      <article key={p.id} className="home-all-products-card flex gap-3 rounded border border-amber-400/50 bg-white/10 p-3 shadow-lg shadow-black/10 backdrop-blur-sm">
                        <img src={p.image} alt={p.title} className="home-all-products-image h-10 w-20 shrink-0 rounded object-cover" />
                        <div className="min-w-0">
                          <Link href={`/products/${p.id}`} className="home-all-products-title font-semibold text-white hover:underline text-xs">{p.title}</Link>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="home-featured-products w-full rounded-3xl border border-amber-400 bg-white/10 p-4 text-left shadow-xl shadow-black/20 sm:p-6 lg:col-span-3 lg:p-8">
                <h2 className="mb-6 text-center text-2xl font-semibold text-amber-400 sm:text-3xl">Featured Products</h2>
                {products.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-slate-950/20 p-6 text-center text-slate-200">
                    Loading featured products...
                  </div>
                ) : featured.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-slate-950/20 p-6 text-center text-slate-200">
                    No featured products selected.
                  </div>
                ) : (
                  <div className="home-featured-products-list grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                    {featured.map((p) => (
                    <article key={p.id} className="home-featured-product-card bg-white/10 border border-amber-400/50 backdrop-blur-sm p-4 rounded shadow-lg shadow-black/10">
                      <img src={p.image} alt={p.title} className="home-featured-product-image h-40 w-full object-cover mb-3 rounded" />
                      <h3 className="home-featured-product-title text-sm sm:text-lg md:text-xl font-semibold text-white">{p.title}</h3>
                      <p className="home-featured-product-sku text-xs sm:text-sm text-slate-300">SKU: {p.sku}</p>
                      <p className="home-featured-product-price mt-2 text-xs sm:text-sm font-bold text-white">{formatNaira(p.price)}</p>
                      <div className="home-featured-product-actions flex items-center justify-between mt-3 gap-2">
                        <Link href={`/products/${p.id}`} className="text-xs sm:text-sm text-blue-400 hover:underline">View details</Link>
                        <button
                          data-test="add-to-cart"
                          onClick={() => {
                            const raw = localStorage.getItem('cart')
                            const cart = raw ? JSON.parse(raw) : {}
                            cart[p.id] = (cart[p.id] || 0) + 1
                            localStorage.setItem('cart', JSON.stringify(cart))
                          }}
                          className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-green-600 text-white rounded hover:bg-green-700 transition"
                        >
                          Add to cart
                        </button>
                      </div>
                    </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          <section className="home-businesses mx-auto mb-[10px] w-full max-w-screen-2xl px-4 sm:px-8">
            <div className="rounded-3xl border border-amber-400 bg-white/10 p-4 text-white shadow-xl shadow-black/20 sm:p-6 lg:p-8">
              <h2 className="mb-6 text-center text-2xl font-semibold text-amber-400 sm:text-3xl">
                Services
              </h2>
              <div className="home-business-list grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
                {businesses.map((business) => (
                  <article key={business.name} className="home-business-card overflow-hidden rounded-xl border border-amber-400/50 bg-white/10 shadow-lg shadow-black/10">
                    <img
                      src={business.images[0]}
                      alt=""
                      loading="lazy"
                      className={`h-32 w-full sm:h-40 ${business.imageFit === 'contain' ? 'bg-white object-contain' : 'object-cover'}`}
                    />
                    <button
                      type="button"
                      onClick={() => setActiveBusiness(business)}
                      aria-haspopup="dialog"
                      className="w-full px-2 py-3 text-center text-sm font-semibold text-white transition hover:text-amber-300 sm:text-base"
                    >
                      {business.name}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </section>

        </div>
      </main>
      {activeBusiness && (
        <div
          className="site-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveBusiness(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="business-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-slate-950 p-5 text-white shadow-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id="business-details-title" className="text-xl font-bold text-amber-400 sm:text-2xl">
                {activeBusiness.name}
              </h2>
              <button
                type="button"
                onClick={() => setActiveBusiness(null)}
                aria-label="Close business details"
                className="rounded px-2 py-1 text-2xl leading-none text-slate-300 hover:bg-white/10"
              >
                &times;
              </button>
            </div>
            <div className={`mb-4 grid gap-2 ${activeBusiness.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {activeBusiness.images.map((image) => (
                <img
                  key={image}
                  src={image}
                  alt={activeBusiness.name}
                  className={`h-64 w-full rounded-lg ${activeBusiness.imageFit === 'contain' ? 'bg-white p-2 object-contain' : 'object-cover'}`}
                />
              ))}
            </div>
            <p className="mb-5 text-sm leading-6 text-slate-200">{activeBusiness.description}</p>
            <a
              href={activeBusiness.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              {activeBusiness.linkLabel}
            </a>
          </section>
        </div>
      )}
    </>
  )
}
