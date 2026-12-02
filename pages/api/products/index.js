import {
  addProduct,
  deleteProduct,
  getProducts,
  MAX_FEATURED_PRODUCTS,
  setFeaturedProducts
} from '../../../lib/productStore'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      res.status(200).json(await getProducts())
    } catch (error) {
      console.error('Failed to read products:', error)
      res.status(500).json({ error: 'Failed to read products' })
    }
    return
  }

  if (req.method === 'POST') {
    const body = req.body || {}
    if (body.action === 'add') {
      if (!body.product || typeof body.product !== 'object' || Array.isArray(body.product)) {
        res.status(400).json({ ok: false, error: 'A product object is required' })
        return
      }
      try {
        const newProduct = await addProduct(body.product)
        res.status(200).json({ ok: true, newProduct })
      } catch (error) {
        console.error('Failed to add product:', error)
        res.status(500).json({ ok: false, error: 'Failed to add product' })
      }
      return
    }

    if (body.action === 'setFeatured') {
      if (!Array.isArray(body.productIds) || body.productIds.length > MAX_FEATURED_PRODUCTS) {
        res.status(400).json({
          ok: false,
          error: `Select no more than ${MAX_FEATURED_PRODUCTS} featured products`
        })
        return
      }
      if (body.productIds.some((id) => typeof id !== 'string' || !id.trim())) {
        res.status(400).json({ ok: false, error: 'Featured product IDs must be non-empty strings' })
        return
      }

      try {
        await setFeaturedProducts(body.productIds)
        res.status(200).json({ ok: true })
      } catch (error) {
        if (error.code === 'INVALID_FEATURED_SELECTION') {
          res.status(400).json({ ok: false, error: error.message })
          return
        }
        console.error('Failed to update featured products:', error)
        res.status(500).json({ ok: false, error: 'Failed to update featured products' })
      }
      return
    }

    res.status(400).json({ error: 'Invalid action' })
    return
  }

  if (req.method === 'DELETE') {
    const id = req.body && req.body.id
    if (typeof id !== 'string' || !id.trim()) {
      res.status(400).json({ ok: false, error: 'A product id is required' })
      return
    }

    try {
      const deleted = await deleteProduct(id)
      if (!deleted) {
        res.status(404).json({ ok: false, error: 'Product not found' })
        return
      }
      res.status(200).json({ ok: true })
    } catch (error) {
      console.error('Failed to delete product:', error)
      res.status(500).json({ ok: false, error: 'Failed to delete product' })
    }
    return
  }

  res.setHeader('Allow', ['GET', 'POST', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
