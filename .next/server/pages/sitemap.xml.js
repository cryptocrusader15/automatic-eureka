"use strict";(()=>{var e={};e.id=164,e.ids=[164,888,660],e.modules={3218:(e,t,r)=>{r.a(e,async(e,a)=>{try{r.r(t),r.d(t,{config:()=>y,default:()=>E,getServerSideProps:()=>_,getStaticPaths:()=>S,getStaticProps:()=>T,reportWebVitals:()=>P,routeModule:()=>A,unstable_getServerProps:()=>N,unstable_getServerSideProps:()=>L,unstable_getStaticParams:()=>m,unstable_getStaticPaths:()=>g,unstable_getStaticProps:()=>w});var o=r(7093),s=r(5244),i=r(1323),u=r(7481),c=r.n(u),n=r(6387),l=r(9885),d=e([l]);l=(d.then?(await d)():d)[0];let p=o.PagesRouteModule,E=(0,i.l)(l,"default"),T=(0,i.l)(l,"getStaticProps"),S=(0,i.l)(l,"getStaticPaths"),_=(0,i.l)(l,"getServerSideProps"),y=(0,i.l)(l,"config"),P=(0,i.l)(l,"reportWebVitals"),w=(0,i.l)(l,"unstable_getStaticProps"),g=(0,i.l)(l,"unstable_getStaticPaths"),m=(0,i.l)(l,"unstable_getStaticParams"),N=(0,i.l)(l,"unstable_getServerProps"),L=(0,i.l)(l,"unstable_getServerSideProps"),A=new p({definition:{kind:s.x.PAGES,page:"/sitemap.xml",pathname:"/sitemap.xml",bundlePath:"",filename:""},components:{App:n.default,Document:c()},userland:l});a()}catch(e){a(e)}})},4793:(e,t,r)=>{r.a(e,async(e,a)=>{try{let d;r.d(t,{Xp:()=>getProducts});var o=r(7147),s=r.n(o),i=r(1017),u=r.n(i),c=r(6113),n=r(8678),l=e([n]);n=(l.then?(await l)():l)[0];let p=u().join(process.cwd(),"data","products.json"),E="seed_products_v1",T="catalog_sha256";function readLocalProducts(){return JSON.parse(s().readFileSync(p,"utf8"))}function normalizeProducts(e){if(!Array.isArray(e))throw Error("Products must be an array");return e.map(e=>{if(!e||"object"!=typeof e||Array.isArray(e))throw Error("Each product must be an object");return{...e,id:null==e.id?(0,c.randomUUID)():String(e.id)}})}async function initializeDatabase(e){let t=await e.connect();try{await t.query(`
      CREATE TABLE IF NOT EXISTS store_products (
        position BIGSERIAL PRIMARY KEY,
        id TEXT NOT NULL UNIQUE,
        product JSONB NOT NULL
      )
    `),await t.query(`
      CREATE TABLE IF NOT EXISTS store_migrations (
        name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `),await t.query(`
      CREATE TABLE IF NOT EXISTS store_catalog_state (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `),await t.query(`
      CREATE TABLE IF NOT EXISTS store_deleted_products (
        product_id TEXT PRIMARY KEY,
        deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `),await t.query("BEGIN");try{await t.query("SELECT pg_advisory_xact_lock($1)",[431920241]);let e=await t.query("SELECT 1 FROM store_migrations WHERE name = $1",[E]);if(0===e.rowCount){let e=normalizeProducts(readLocalProducts());for(let r of e)await t.query("INSERT INTO store_products (id, product) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",[r.id,r]);await t.query("INSERT INTO store_migrations (name) VALUES ($1)",[E])}let r=(0,c.createHash)("sha256").update(s().readFileSync(p)).digest("hex"),a=await t.query("SELECT value FROM store_catalog_state WHERE key = $1",[T]);if(a.rows[0]?.value!==r){let e=normalizeProducts(readLocalProducts()),a=await t.query("SELECT product_id FROM store_deleted_products"),o=new Set(a.rows.map(e=>e.product_id));for(let r of e){if(o.has(r.id))continue;let e=await t.query(`UPDATE store_products
             SET product = $2::jsonb || CASE
               WHEN product ? 'featured' THEN jsonb_build_object('featured', product->'featured')
               ELSE '{}'::jsonb
             END
             WHERE id = $1`,[r.id,r]);0===e.rowCount&&await t.query("INSERT INTO store_products (id, product) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",[r.id,r])}await t.query(`INSERT INTO store_catalog_state (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,[T,r])}await t.query("COMMIT")}catch(e){throw await t.query("ROLLBACK"),e}}finally{t.release()}}async function ensureDatabaseInitialized(e){d||(d=initializeDatabase(e).catch(e=>{throw d=null,e})),await d}async function getProducts(){let e=process.env.DATABASE_URL?(globalThis.productStorePool||(globalThis.productStorePool=new n.Pool({connectionString:process.env.DATABASE_URL,max:5})),globalThis.productStorePool):null;if(!e)return readLocalProducts();await ensureDatabaseInitialized(e);let t=await e.query("SELECT product FROM store_products ORDER BY position");return t.rows.map(e=>e.product)}a()}catch(e){a(e)}})},9885:(e,t,r)=>{r.a(e,async(e,a)=>{try{r.r(t),r.d(t,{default:()=>Sitemap,getServerSideProps:()=>getServerSideProps});var o=r(4793),s=e([o]);async function getServerSideProps({res:e}){let t=process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000",r=await (0,o.Xp)(),a='<?xml version="1.0" encoding="UTF-8"?>\n';return a+='<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n',["/","/products","/about","/contact"].forEach(e=>{a+=`  <url>
    <loc>${t}${e}</loc>
  </url>
`}),r.forEach(e=>{a+=`  <url>
    <loc>${t}/products/${e.id}</loc>
  </url>
`}),a+="</urlset>",e.setHeader("Content-Type","text/xml"),e.write(a),e.end(),{props:{}}}function Sitemap(){return null}o=(s.then?(await s)():s)[0],a()}catch(e){a(e)}})},2785:e=>{e.exports=require("next/dist/compiled/next-server/pages.runtime.prod.js")},968:e=>{e.exports=require("next/head")},6689:e=>{e.exports=require("react")},6405:e=>{e.exports=require("react-dom")},997:e=>{e.exports=require("react/jsx-runtime")},8678:e=>{e.exports=import("pg")},6113:e=>{e.exports=require("crypto")},7147:e=>{e.exports=require("fs")},1017:e=>{e.exports=require("path")},2781:e=>{e.exports=require("stream")},9796:e=>{e.exports=require("zlib")}};var t=require("../webpack-runtime.js");t.C(e);var __webpack_exec__=e=>t(t.s=e),r=t.X(0,[966,424,481,450,387],()=>__webpack_exec__(3218));module.exports=r})();