import fs from 'fs'
import path from 'path'
import { createHash, randomUUID } from 'crypto'
import { Pool } from 'pg'

const dataFile = path.join(process.cwd(), 'data', 'products.json')
const seedMigration = 'seed_products_v1'
const catalogStateKey = 'catalog_sha256'
export const MAX_FEATURED_PRODUCTS = 8
let initialization

function getPool() {
  if (!process.env.DATABASE_URL) return null
  if (!globalThis.productStorePool) {
    globalThis.productStorePool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5
    })
  }
  return globalThis.productStorePool
}

function readLocalProducts() {
  return JSON.parse(fs.readFileSync(dataFile, 'utf8'))
}

function getCatalogHash() {
  return createHash('sha256').update(fs.readFileSync(dataFile)).digest('hex')
}

function writeLocalProducts(products) {
  fs.writeFileSync(dataFile, JSON.stringify(products, null, 2), 'utf8')
}

function normalizeProducts(products) {
  if (!Array.isArray(products)) {
    throw new Error('Products must be an array')
  }

  return products.map((product) => {
    if (!product || typeof product !== 'object' || Array.isArray(product)) {
      throw new Error('Each product must be an object')
    }

    return { ...product, id: product.id == null ? randomUUID() : String(product.id) }
  })
}

async function initializeDatabase(pool) {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS store_products (
        position BIGSERIAL PRIMARY KEY,
        id TEXT NOT NULL UNIQUE,
        product JSONB NOT NULL
      )
    `)
    await client.query(`
      CREATE TABLE IF NOT EXISTS store_migrations (
        name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)
    await client.query(`
      CREATE TABLE IF NOT EXISTS store_catalog_state (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `)
    await client.query(`
      CREATE TABLE IF NOT EXISTS store_deleted_products (
        product_id TEXT PRIMARY KEY,
        deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)
    await client.query('BEGIN')
    try {
      await client.query('SELECT pg_advisory_xact_lock($1)', [431920241])
      const migration = await client.query(
        'SELECT 1 FROM store_migrations WHERE name = $1',
        [seedMigration]
      )

      if (migration.rowCount === 0) {
        const products = normalizeProducts(readLocalProducts())
        for (const product of products) {
          await client.query(
            'INSERT INTO store_products (id, product) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING',
            [product.id, product]
          )
        }
        await client.query('INSERT INTO store_migrations (name) VALUES ($1)', [seedMigration])
      }

      const catalogHash = getCatalogHash()
      const currentCatalogState = await client.query(
        'SELECT value FROM store_catalog_state WHERE key = $1',
        [catalogStateKey]
      )
      if (currentCatalogState.rows[0]?.value !== catalogHash) {
        const products = normalizeProducts(readLocalProducts())
        const deletedProducts = await client.query('SELECT product_id FROM store_deleted_products')
        const deletedIds = new Set(deletedProducts.rows.map((row) => row.product_id))

        for (const product of products) {
          if (deletedIds.has(product.id)) continue
          const updated = await client.query(
            `UPDATE store_products
             SET product = $2::jsonb || CASE
               WHEN product ? 'featured' THEN jsonb_build_object('featured', product->'featured')
               ELSE '{}'::jsonb
             END
             WHERE id = $1`,
            [product.id, product]
          )
          if (updated.rowCount === 0) {
            await client.query(
              'INSERT INTO store_products (id, product) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING',
              [product.id, product]
            )
          }
        }

        await client.query(
          `INSERT INTO store_catalog_state (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
          [catalogStateKey, catalogHash]
        )
      }

      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    }
  } finally {
    client.release()
  }
}

async function ensureDatabaseInitialized(pool) {
  if (!initialization) {
    initialization = initializeDatabase(pool).catch((error) => {
      initialization = null
      throw error
    })
  }
  await initialization
}

export async function getProducts() {
  const pool = getPool()
  if (!pool) return readLocalProducts()

  await ensureDatabaseInitialized(pool)
  const result = await pool.query('SELECT product FROM store_products ORDER BY position')
  return result.rows.map((row) => row.product)
}

export async function addProduct(product) {
  const newProduct = { ...product, id: randomUUID() }
  const pool = getPool()

  if (!pool) {
    const products = readLocalProducts()
    products.push(newProduct)
    writeLocalProducts(products)
    return newProduct
  }

  await ensureDatabaseInitialized(pool)
  await pool.query(
    'INSERT INTO store_products (id, product) VALUES ($1, $2)',
    [newProduct.id, newProduct]
  )
  return newProduct
}

export async function deleteProduct(id) {
  const productId = String(id || '')
  if (!productId) {
    throw new Error('A product id is required')
  }

  const pool = getPool()

  if (!pool) {
    const products = readLocalProducts()
    const remainingProducts = products.filter((product) => String(product.id) !== productId)
    if (remainingProducts.length === products.length) return false
    writeLocalProducts(remainingProducts)
    return true
  }

  await ensureDatabaseInitialized(pool)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query('DELETE FROM store_products WHERE id = $1', [productId])
    if (result.rowCount > 0) {
      await client.query(
        'INSERT INTO store_deleted_products (product_id) VALUES ($1) ON CONFLICT (product_id) DO NOTHING',
        [productId]
      )
    }
    await client.query('COMMIT')
    return result.rowCount > 0
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function setFeaturedProducts(productIds) {
  if (!Array.isArray(productIds) || productIds.length > MAX_FEATURED_PRODUCTS) {
    const error = new Error(`Select no more than ${MAX_FEATURED_PRODUCTS} featured products`)
    error.code = 'INVALID_FEATURED_SELECTION'
    throw error
  }

  const ids = productIds.map((id) => String(id))
  if (ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length) {
    const error = new Error('Featured product IDs must be unique and non-empty')
    error.code = 'INVALID_FEATURED_SELECTION'
    throw error
  }

  const selectedIds = new Set(ids)
  const pool = getPool()

  if (!pool) {
    const products = readLocalProducts()
    const productIdsInStore = new Set(products.map((product) => String(product.id)))
    if (ids.some((id) => !productIdsInStore.has(id))) {
      const error = new Error('A selected product no longer exists')
      error.code = 'INVALID_FEATURED_SELECTION'
      throw error
    }

    writeLocalProducts(products.map((product) => ({
      ...product,
      featured: selectedIds.has(String(product.id))
    })))
    return
  }

  await ensureDatabaseInitialized(pool)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query('SELECT id FROM store_products FOR UPDATE')
    const productIdsInStore = new Set(result.rows.map((row) => row.id))
    if (ids.some((id) => !productIdsInStore.has(id))) {
      const error = new Error('A selected product no longer exists')
      error.code = 'INVALID_FEATURED_SELECTION'
      throw error
    }

    await client.query(
      `UPDATE store_products
       SET product = product || jsonb_build_object('featured', id = ANY($1::text[]))`,
      [ids]
    )
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
