import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { formatNaira } from '../lib/formatCurrency'

const MAX_FEATURED_PRODUCTS = 8

async function postProductAction(payload) {
  const response = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const body = await response.json()
  if (!response.ok || body.ok !== true) {
    throw new Error(body.error || 'Product update failed')
  }
  return body
}

async function deleteProductAction(id) {
  const response = await fetch('/api/products', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
  const body = await response.json()
  if (!response.ok || body.ok !== true) {
    throw new Error(body.error || 'Failed to delete product')
  }
}

async function uploadImageFile(file) {
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`))
    reader.readAsDataURL(file)
  })

  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, data })
  })
  const body = await response.json()
  if (!response.ok || !body.ok) {
    throw new Error(body.error || `Failed to upload ${file.name}`)
  }
  return body.path
}

export default function Admin() {
  const router = useRouter()
  const [products, setProducts] = useState([])
  const [selectedProductId, setSelectedProductId] = useState('')
  const [featuredProductIds, setFeaturedProductIds] = useState([])
  const [savingFeatured, setSavingFeatured] = useState(false)
  const [featuredStatus, setFeaturedStatus] = useState({ message: '', error: false })
  const [form, setForm] = useState({ title: '', price: '', sku: '', category: '', image: '', images: '', description: '' })
  const [uploading, setUploading] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [statusError, setStatusError] = useState(false)
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.localStorage.getItem('adminAuth') === 'true') {
      setAuthorized(true)
      refresh().catch((error) => showStatus(error.message, true))
    } else {
      router.replace('/login')
    }
  }, [router])

  if (!authorized) {
    return <div className="min-h-screen p-8 text-white">Redirecting to login...</div>
  }

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('adminAuth')
      router.replace('/')
    }
  }

  async function refresh() {
    const response = await fetch('/api/products')
    if (!response.ok) throw new Error('Failed to refresh products')
    const loadedProducts = await response.json()
    setProducts(loadedProducts)
    const hasSavedFeaturedSelection = loadedProducts.some((product) => typeof product.featured === 'boolean')
    setFeaturedProductIds(
      (hasSavedFeaturedSelection
        ? loadedProducts.filter((product) => product.featured).slice(0, MAX_FEATURED_PRODUCTS)
        : loadedProducts.slice(0, MAX_FEATURED_PRODUCTS)
      ).map((product) => String(product.id))
    )
    setSelectedProductId((currentId) => (
      loadedProducts.some((product) => String(product.id) === currentId)
        ? currentId
        : loadedProducts.length
          ? String(loadedProducts[0].id)
          : ''
    ))
  }

  function showStatus(message, isError = false) {
    setStatusMessage(message)
    setStatusError(isError)
    setTimeout(() => setStatusMessage(''), 4000)
  }

  function showFeaturedStatus(message, isError = false) {
    setFeaturedStatus({ message, error: isError })
    setTimeout(() => setFeaturedStatus({ message: '', error: false }), 4000)
  }

  async function saveFeaturedSelection() {
    setSavingFeatured(true)
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setFeatured', productIds: featuredProductIds })
      })
      const body = await response.json()
      if (!response.ok || body.ok !== true) {
        throw new Error(body.error || 'Failed to save featured products')
      }

      await refresh()
      showFeaturedStatus('Featured products saved')
    } catch (error) {
      showFeaturedStatus(error.message || 'Failed to save featured products', true)
    } finally {
      setSavingFeatured(false)
    }
  }

  async function addProduct(e) {
    e.preventDefault()
    const additionalImages = form.images
      .split(/[,\n]+/)
      .map((item) => item.trim())
      .filter(Boolean)
    const image = form.image || additionalImages[0] || ''
    const images = image
      ? [image, ...additionalImages.filter((path) => path !== image)]
      : additionalImages

    const product = {
      ...form,
      price: Number(form.price),
      images: images.length ? images : undefined,
      image
    }

    try {
      await postProductAction({ action: 'add', product })
      await refresh()
      setForm({ title: '', price: '', sku: '', category: '', image: '', images: '', description: '' })
      showStatus(`Product added: ${product.title}`)
    } catch (error) {
      showStatus(error.message || 'Failed to add product', true)
    }
  }

  function downloadJSON() {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'products.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function deleteSelectedProduct() {
    const product = products.find((item) => String(item.id) === selectedProductId)
    if (!product) {
      showStatus('Select a product to delete', true)
      return
    }
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return

    try {
      await deleteProductAction(selectedProductId)
      await refresh()
      showStatus(`Deleted product: ${product.title}`)
    } catch (error) {
      showStatus(error.message || 'Failed to delete product', true)
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="flex items-center justify-between max-w-5xl mx-auto mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-slate-600">Manage products and export your product catalog.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-200 transition"
        >
          Logout
        </button>
      </div>
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-3">Add Product</h2>
          <p className="text-sm text-gray-600 mb-4">Use this form to add products without editing `data/products.json` directly.</p>
          {statusMessage && <div className={`mb-3 p-3 rounded ${statusError ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{statusMessage}</div>}
          <form onSubmit={addProduct}>
            <input className="w-full mb-2 border px-3 py-2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <input type="number" step="0.01" className="w-full mb-2 border px-3 py-2" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <input className="w-full mb-2 border px-3 py-2" placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <input className="w-full mb-2 border px-3 py-2" placeholder="Category" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />

            <div className="mb-2">
              <label className="block mb-1">Image</label>
              <input type="text" className="w-full mb-2 border px-3 py-2" placeholder="Image path (e.g. /images/part.jpg)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              <input type="file" accept="image/*" disabled={uploading} onChange={async (e) => {
                const file = e.target.files && e.target.files[0]
                if (!file) return
                setUploading(true)
                try {
                  const imagePath = await uploadImageFile(file)
                  setForm((current) => ({ ...current, image: imagePath }))
                } catch (error) {
                  showStatus(error.message, true)
                } finally {
                  setUploading(false)
                  e.target.value = ''
                }
              }} />
              {uploading && <div className="text-sm text-gray-600">Uploading...</div>}
              {form.image && <div className="text-sm text-gray-600">Image: {form.image}</div>}
            </div>
            <div className="mb-2">
              <label className="block mb-1">Additional images</label>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                className="w-full mb-2"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || [])
                  e.target.value = ''
                  if (files.length === 0) return

                  setUploading(true)
                  const uploadedPaths = []
                  const failedFiles = []
                  for (const file of files) {
                    try {
                      uploadedPaths.push(await uploadImageFile(file))
                    } catch (error) {
                      failedFiles.push(`${file.name}: ${error.message}`)
                    }
                  }

                  if (uploadedPaths.length > 0) {
                    setForm((current) => {
                      const existingImages = current.images
                        .split(/[,\n]+/)
                        .map((item) => item.trim())
                        .filter(Boolean)
                      return { ...current, images: [...existingImages, ...uploadedPaths].join('\n') }
                    })
                  }
                  setUploading(false)
                  if (failedFiles.length > 0) {
                    showStatus(`Some images failed to upload: ${failedFiles.join('; ')}`, true)
                  } else {
                    showStatus(`Uploaded ${uploadedPaths.length} additional image${uploadedPaths.length === 1 ? '' : 's'}`)
                  }
                }}
              />
              <textarea
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                className="w-full mb-2 border px-3 py-2"
                placeholder="Upload extra images above, or enter image paths one per line"
                rows={4}
              />
              <p className="text-sm text-gray-500">Optional: select multiple files to upload them to this product’s detail gallery.</p>
            </div>

            <textarea className="w-full mb-2 border px-3 py-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Add</button>
          </form>
          <div className="mt-4">
            <button onClick={downloadJSON} className="px-3 py-2 bg-gray-200 rounded">Download JSON</button>
          </div>
        </section>

        <section className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-3">Current Products</h2>
          <ul className="space-y-3">
            {products.map((p) => (
              <li key={p.id} className="border rounded p-2">
                <div className="flex justify-between">
                  <div>
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-sm text-gray-600">{formatNaira(p.price)} — {p.sku}</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <h3 className="font-semibold mb-2">Delete a product</h3>
            <label htmlFor="delete-product" className="sr-only">Choose product to delete</label>
            <select
              id="delete-product"
              data-test="delete-product"
              value={selectedProductId}
              onChange={(event) => setSelectedProductId(event.target.value)}
              className="w-full border px-3 py-2 mb-2"
            >
              {products.length === 0 && <option value="">No products available</option>}
              {products.map((product) => (
                <option key={product.id} value={String(product.id)}>
                  {product.title}{product.sku ? ` — ${product.sku}` : ''}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={deleteSelectedProduct}
                disabled={!selectedProductId}
                className="px-3 py-2 bg-red-600 text-white rounded disabled:opacity-50"
              >
                Delete selected product
              </button>
              <button type="button" onClick={refresh} className="px-3 py-2 bg-gray-200 rounded">Refresh</button>
            </div>
          </div>
        </section>
      </div>
      <section className="max-w-5xl mx-auto mt-6 rounded bg-white p-6 shadow">
        <h2 className="mb-2 text-xl font-bold">Featured Products</h2>
        <p className="mb-4 text-sm text-gray-600">
          Select up to {MAX_FEATURED_PRODUCTS} products to show on the homepage. If you have not saved a selection yet, the current first {MAX_FEATURED_PRODUCTS} products are preselected.
        </p>
        {featuredStatus.message && (
          <div role="status" className={`mb-4 rounded p-3 ${featuredStatus.error ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
            {featuredStatus.message}
          </div>
        )}
        {products.length === 0 ? (
          <p className="text-sm text-gray-600">Add products before choosing featured items.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {products.map((product) => {
                const id = String(product.id)
                const isFeatured = featuredProductIds.includes(id)
                return (
                  <label key={id} className="flex items-center gap-3 rounded border p-3">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      disabled={!isFeatured && featuredProductIds.length >= MAX_FEATURED_PRODUCTS}
                      onChange={(event) => {
                        setFeaturedProductIds((currentIds) => (
                          event.target.checked
                            ? [...currentIds, id]
                            : currentIds.filter((currentId) => currentId !== id)
                        ))
                      }}
                    />
                    <span>
                      <span className="block font-semibold">{product.title}</span>
                      {product.sku && <span className="block text-sm text-gray-600">{product.sku}</span>}
                    </span>
                  </label>
                )
              })}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={saveFeaturedSelection}
                disabled={savingFeatured}
                className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
              >
                {savingFeatured ? 'Saving...' : 'Save featured products'}
              </button>
              <span className="text-sm text-gray-600">{featuredProductIds.length} of {MAX_FEATURED_PRODUCTS} selected</span>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
