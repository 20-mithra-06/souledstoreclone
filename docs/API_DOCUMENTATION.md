# API (base: /api)

Authenticated routes need `Authorization: Bearer <supabase access token>`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | /health | – | Health check |
| GET | /categories | – | List categories |
| GET | /products | – | Search and filter: `gender, category, q, min, max, sort, page, limit` |
| GET | /products/recommendations | – | Simple recommendations |
| GET | /products/:slug | – | Product with images and variants |
| GET/POST | /products/:id/reviews | –/user | Reviews and average rating |
| GET/PATCH | /me | user | Profile |
| GET/POST | /cart | user | View cart, add item |
| PATCH/DELETE | /cart/items/:id | user | Change quantity, remove |
| GET/POST | /wishlist | user | View, add |
| DELETE | /wishlist/:productId | user | Remove |
| GET/POST | /orders | user | Order history, place order (cash on delivery) |
| GET | /orders/:id | user | Order detail |
| POST | /ai/stylist, /ai/outfits, /ai/chat | user | Gemini-powered styling and chat |
| POST | /ai/try-on | user | External virtual try-on (503 until configured) |
| GET | /admin/stats | admin | Dashboard totals and sales by day |
| POST/PATCH/DELETE | /admin/products… | admin | Manage products |
| PATCH | /admin/variants/:id/stock | admin | Inventory |
| POST/DELETE | /admin/categories… | admin | Manage categories |
| GET/PATCH | /admin/orders… | admin | View orders, update status |
| GET/DELETE | /admin/reviews… | admin | Moderate reviews |

Errors return `{ "error": "message" }` with a proper HTTP status.
