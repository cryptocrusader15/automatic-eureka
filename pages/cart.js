import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatNaira } from '../lib/formatCurrency'
import WhatsAppPopup from '../components/WhatsAppPopup'

const stripeNotSetMessage = 'STRIPE NOT SET. CONTACT SELLER VIA WHATSAPP.'

function loadCart() {
  try {
    const raw = localStorage.getItem('cart')
    return raw ? JSON.parse(raw) : {}
  } catch (e) { return {} }
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart))
}

export default function Cart() {
  const [cart, setCart] = useState({})
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [whatsAppPopupOpen, setWhatsAppPopupOpen] = useState(false)

  useEffect(() => {
    setCart(loadCart())
    fetch('/api/products').then(r => r.json()).then(setProducts)
  }, [])

  const items = Object.entries(cart).map(([id, qty]) => {
    const product = products.find((p) => String(p.id) === String(id)) || { title: 'Unknown', price: 0 }
    return { id, qty, product }
  })

  const subtotal = items.reduce((s, it) => s + (it.product.price || 0) * it.qty, 0)
  const whatsappOrderMessage = [
    'Hello, I would like to place an order:',
    '',
    ...items.map((item) => [
      `- ${item.product.title}${item.product.sku ? ` (SKU: ${item.product.sku})` : ''}`,
      `  Quantity: ${item.qty}`,
      `  Unit price: ${formatNaira(item.product.price || 0)}`,
      `  Line total: ${formatNaira((item.product.price || 0) * item.qty)}`
    ].join('\n')),
    '',
    `Subtotal: ${formatNaira(subtotal)}`
  ].join('\n')

  function updateQty(id, qty) {
    const next = { ...cart }
    if (qty <= 0) delete next[id]
    else next[id] = qty
    setCart(next)
    saveCart(next)
  }

  function clearCart() {
    localStorage.removeItem('cart')
    setCart({})
  }

  async function checkout() {
    setLoading(true)
    setCheckoutError('')
    setWhatsAppPopupOpen(false)

    try {
      const lineItems = items.map((it) => ({ id: it.id, title: it.product.title, price: it.product.price, quantity: it.qty }))
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: lineItems })
      })
      const body = await res.json()

      if (!res.ok) {
        if (res.status === 503) {
          setWhatsAppPopupOpen(true)
          return
        }
        throw new Error(body.error || 'Could not start checkout. Please try again.')
      }

      if (!body.url) {
        throw new Error('Checkout did not return a payment link. Please try again.')
      }

      window.location.assign(body.url)
    } catch (error) {
      console.error('Checkout failed:', error)
      setCheckoutError(error.message || 'Could not start checkout. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Your Cart</h1>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded bg-slate-700 px-4 py-2 text-sm text-white transition hover:bg-slate-800"
            >
              Home
            </Link>
            <button
              type="button"
              onClick={clearCart}
              disabled={items.length === 0}
              className="rounded bg-red-600 px-4 py-2 text-sm text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear cart
            </button>
          </div>
        </div>
        {items.length === 0 && <div className="mb-4">Your cart is empty. <Link href="/products" className="text-blue-600">Browse products</Link></div>}

        <div className="space-y-4">
          {items.map((it) => (
            <div key={it.id} className="flex items-center justify-between border rounded p-3">
              <div>
                <div className="font-semibold">{it.product.title}</div>
                {it.product.sku && <div className="text-sm text-gray-600">SKU: {it.product.sku}</div>}
                <div className="text-sm text-gray-600">{formatNaira(it.product.price)}</div>
              </div>
              <div className="flex items-center gap-2">
                <input type="number" min="0" value={it.qty} onChange={(e) => updateQty(it.id, Number(e.target.value))} className="w-20 border rounded px-2 py-1" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-between items-center">
          <div className="text-lg">Subtotal: <span className="font-bold">{formatNaira(subtotal)}</span></div>
          <div>
            <button onClick={checkout} disabled={items.length === 0 || loading} className="px-4 py-2 bg-green-600 text-white rounded">{loading ? 'Processing...' : 'Checkout'}</button>
          </div>
        </div>
        {checkoutError && (
          <p role="alert" className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {checkoutError}
          </p>
        )}
      </div>
      {whatsAppPopupOpen && (
        <WhatsAppPopup
          title={stripeNotSetMessage}
          description="Your cart details are ready. Tap Send in WhatsApp to share your order with the seller."
          message={whatsappOrderMessage}
          onClose={() => setWhatsAppPopupOpen(false)}
        />
      )}
    </main>
  )
}
