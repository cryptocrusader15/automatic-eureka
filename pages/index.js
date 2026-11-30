import { useEffect, useState } from 'react'
import Link from 'next/link'
import Seo from '../components/Seo'
import { formatNaira } from '../lib/formatCurrency'

const flyers = [
  {
    category: 'Industrial Packaging',
    title: 'Nylon Cutting Machine',
    description: 'Built for fast, clean, and reliable cutting and sealing of nylon bags and packaging rolls.',
    features: ['Precision Cutting', 'Heavy-Duty Rollers', 'High Output'],
    action: 'Request a Quote',
    image: '/images/ncmi.jpg',
    imageAlt: 'Nylon Cutting Machine'
  },
  {
    category: 'Liquid & Paste Filling',
    title: 'Double Head Piston Liquid Filling Machine',
    description: 'Twin-nozzle pneumatic piston filler engineered for fast, accurate, and drip-free liquid filling.',
    features: ['Dual Filling Heads', 'Stainless Steel Hopper', 'Adjustable Volume'],
    action: 'Order Now',
    image: '/images/dhplfmi.webp',
    imageAlt: 'Double Head Piston Liquid Filling Machine'
  },
  {
    category: 'Automated Packaging',
    title: 'Powder Packaging Machine',
    description: 'Automatic form, fill, and seal powder packing for spices, flour, milk powder, and detergents.',
    features: ['Digital Control Panel', 'Accurate Dosing', 'Stainless Steel Body'],
    action: 'Get Pricing',
    image: '/images/ppmi.jpg',
    imageAlt: 'Powder Packaging Machine'
  },
  {
    category: 'Waste & Recycling',
    title: '40-Ton Baling Machine',
    description: 'Heavy-duty hydraulic compactor for compressing nylon, plastics, cartons, and scrap into tight bales.',
    features: ['40-Ton Force', 'Twin Hydraulic Cylinders', 'Heavy Steel Frame'],
    action: 'Inquire Today',
    image: '/images/40tbmi.jpg',
    imageAlt: '40-Ton Baling Machine'
  },
  {
    category: 'Inline Batch Coding',
    title: 'Automatic Laser Coding Machine',
    description: 'Permanent, ink-free laser marking for expiry dates, batch numbers, and barcodes on moving lines.',
    features: ['Conveyor Included', 'Zero Ink Needed', 'Built-In Monitor'],
    action: 'Book a Demo',
    image: '/images/alcmi.jpg',
    imageAlt: 'Automatic Laser Coding Machine'
  },
  {
    category: 'Portable Coding',
    title: 'Handheld Mini Printer',
    description: 'Compact touchscreen inkjet printer for printing dates, QR codes, and text on cartons, bottles, and bags.',
    features: ['Touchscreen Display', 'Portable & Cordless', 'Multi-Surface Ink'],
    action: 'Shop Now',
    image: '/images/hhpi.jpg',
    imageAlt: 'Handheld Mini Printer'
  }
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [activeFlyer, setActiveFlyer] = useState(0)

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

  const featured = Array.isArray(products) ? products.slice(0, 8) : []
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
        className="relative min-h-screen bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/images/background.jpg')` }}
      >
        <div className="min-h-screen bg-black/60 pt-[5px]">
          <div className="mx-[10px] grid grid-cols-1 gap-[5px] lg:h-[46.2vh] lg:min-h-[308px] lg:max-h-[528px] lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)]">
            <section
              aria-label="Promotional flyers"
              className="home-flyer-slider relative h-[46.2vh] min-h-[308px] max-h-[528px] w-full overflow-hidden rounded-lg bg-slate-950 lg:h-full lg:max-h-none lg:min-h-0"
            >
              {flyers.map((flyer, index) => (
                <article
                  key={flyer.title}
                  aria-hidden={index !== activeFlyer}
                  className={`home-flyer-slide transition-opacity duration-700 ${
                    index === activeFlyer ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                >
                  <div className="home-flyer-slide-content">
                    <span className="home-flyer-tag">{flyer.category}</span>
                    <h2>{flyer.title}</h2>
                    <p>{flyer.description}</p>
                    <div className="home-flyer-features">
                      {flyer.features.map((feature) => <span key={feature}>{feature}</span>)}
                    </div>
                    <div className="home-flyer-cta-row">
                      <Link href="/contact" tabIndex={index === activeFlyer ? 0 : -1} className="home-flyer-cta">
                        {flyer.action}
                      </Link>
                      <span className="home-flyer-contact-note">Contact us for details</span>
                    </div>
                  </div>
                  <div className="home-flyer-slide-image">
                    <img src={flyer.image} alt={flyer.imageAlt} />
                  </div>
                </article>
              ))}
              <button
                type="button"
                onClick={showPreviousFlyer}
                aria-label="Previous flyer"
                className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-2xl text-white backdrop-blur-sm transition hover:bg-black/70 sm:left-6"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={showNextFlyer}
                aria-label="Next flyer"
                className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-2xl text-white backdrop-blur-sm transition hover:bg-black/70 sm:right-6"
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
            <aside aria-label="Promotional GIFs" className="home-gif-section grid w-full grid-cols-3 overflow-hidden rounded-lg bg-slate-950 lg:h-full lg:min-h-0 lg:grid-cols-2 lg:grid-rows-2">
              <div className="aspect-square overflow-hidden lg:col-span-2 lg:aspect-auto lg:flex lg:min-h-0 lg:items-center lg:justify-center">
                <img src="/images/gif1.gif" alt="Promotional animation 1" className="h-full w-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden lg:aspect-auto lg:flex lg:min-h-0 lg:items-center lg:justify-center">
                <img src="/images/gif2.gif" alt="Promotional animation 2" className="h-full w-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden lg:aspect-auto lg:flex lg:min-h-0 lg:items-center lg:justify-center">
                <img src="/images/gif3.gif" alt="Promotional animation 3" className="h-full w-full object-cover" />
              </div>
            </aside>
          </div>

          <div className="mx-auto w-full max-w-screen-2xl p-4 text-white sm:p-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 lg:items-stretch">
              <section className="home-all-products rounded-3xl border border-white/20 bg-white/10 p-4 text-left shadow-xl shadow-black/20 sm:p-6 lg:relative lg:col-span-1 lg:overflow-hidden">
                <h2 className="mb-4 text-center text-xl font-semibold text-amber-400 sm:text-2xl">All Products</h2>
                {products.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-slate-950/20 p-4 text-center text-slate-200">
                    Loading products...
                  </div>
                ) : (
                  <div className="home-all-products-list flex flex-col gap-3 lg:absolute lg:inset-x-6 lg:bottom-6 lg:top-20 lg:overflow-y-auto lg:pr-2">
                    {products.map((p) => (
                      <article key={p.id} className="home-all-products-card flex gap-3 rounded border border-white/10 bg-white/10 p-3 shadow-lg shadow-black/10 backdrop-blur-sm">
                        <img src={p.image} alt={p.title} className="home-all-products-image h-10 w-20 shrink-0 rounded object-cover" />
                        <div className="min-w-0">
                          <Link href={`/products/${p.id}`} className="home-all-products-title font-semibold text-white hover:underline text-xs">{p.title}</Link>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="home-featured-products w-full rounded-3xl border border-white/20 bg-white/10 p-4 text-left shadow-xl shadow-black/20 sm:p-6 lg:col-span-3 lg:p-8">
                <h2 className="mb-6 text-center text-2xl font-semibold text-amber-400 sm:text-3xl">Featured Products</h2>
                {featured.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-slate-950/20 p-6 text-center text-slate-200">
                    Loading featured products...
                  </div>
                ) : (
                  <div className="home-featured-products-list grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                    {featured.map((p) => (
                    <article key={p.id} className="home-featured-product-card bg-white/10 border border-white/10 backdrop-blur-sm p-4 rounded shadow-lg shadow-black/10">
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

        </div>
      </main>
    </>
  )
}
