# SoulStore AI – Smart Fashion Shopping Platform

SoulStore AI is a full-stack fashion store with an AI stylist built in. Shoppers browse a men-first catalogue, add items to their bag or wishlist, check out, and get outfit ideas from the AI Dressing Studio. Admins manage products, stock, orders, and reviews from a dashboard.

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide icons
- **Backend:** Node.js, Express REST API
- **Database and auth:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **AI:** xAI Grok API for styling, outfit generation, and the fashion chatbot
- **Hosting (optional):** Render (backend as a Web Service, frontend as a Static Site)

---

## Table of contents

1. [Features](#features)
2. [Screens](#screens)
3. [Technology stack](#technology-stack)
4. [Folder structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [Quick start (local)](#quick-start-local)
7. [Environment variables](#environment-variables)
8. [Supabase setup](#supabase-setup)
9. [Storage and product images](#storage-and-product-images)
10. [Authentication configuration](#authentication-configuration)
11. [AI configuration](#ai-configuration)
12. [API overview](#api-overview)
13. [Deploying to Render](#deploying-to-render)
14. [Troubleshooting](#troubleshooting)
15. [Security notes](#security-notes)
16. [Known limitations](#known-limitations)
17. [Roadmap](#roadmap)
18. [Documentation index](#documentation-index)

---

## Features

### Shopping
- Men-first homepage with new arrivals, premium outfits, a streetwear banner, women's, footwear, and accessories rows
- Category pages for `/men`, `/women`, `/footwear`, and `/accessories`, plus a full `/shop` page
- Search by name, filter by gender and category, filter by price range, and sort by newest, price, or name
- Product pages with image gallery, colour swatches, size selector, live stock status, and low-stock warning
- Reviews and star ratings, one review per customer per product
- Cart with quantity changes, removal, and free shipping above a set amount
- Wishlist with one-tap save from any product card
- Checkout with delivery address form and cash on delivery
- Order history and order detail pages with a status tracker

### AI Dressing Studio (`/ai-studio`)
- **Personal Stylist:** pick an occasion, styles, colours, gender, and budget to get one complete look built from catalogue items
- **Outfit Generator:** three outfits (top, bottom, footwear, accessories) for an occasion and colour palette
- **Fashion Chatbot:** answers fashion questions, recommends products, and saves conversation history for signed-in users
- **Virtual Try-On:** uploads your photo and a garment photo, then calls an external try-on provider. It shows a clear message when no provider is configured.

### Accounts
- Email and password sign-up and sign-in through Supabase Auth
- Profile page to update name and phone number
- Protected pages redirect to sign-in and return you to where you were

### Admin dashboard (`/admin`, admins only)
- Totals for products, users, and orders, plus a sales-by-day chart
- Add and delete products
- Set stock for each size and colour
- View orders and update their status
- Moderate reviews

Admin access is enforced on the backend and in the database policies. Being hidden on the frontend is not enough on its own.

---

## Screens

| Area | Routes |
|---|---|
| Home | `/` |
| Shop | `/shop`, `/men`, `/women`, `/footwear`, `/accessories` |
| Product | `/product/:slug` |
| Bag and checkout | `/cart`, `/checkout` |
| Wishlist | `/wishlist` |
| Account | `/login`, `/register`, `/profile`, `/orders`, `/orders/:id` |
| AI | `/ai-studio` |
| Admin | `/admin` |
| Info | `/about`, `/contact` |

---

## Technology stack

| Layer | Tools |
|---|---|
| UI | React 18, React Router 6, Tailwind CSS 3, Lucide React |
| Build | Vite 5 |
| API | Express 4, Helmet, CORS, express-rate-limit |
| Data | Supabase PostgreSQL with Row Level Security |
| Auth | Supabase Auth (email and password) |
| Files | Supabase Storage (`product-images` bucket) |
| AI | xAI Grok (`api.x.ai`, OpenAI-compatible chat API) |

---

## Folder structure

```
SoulStore-AI/
├── frontend/
│   ├── public/assets/        Product, hero, and banner photos
│   │   ├── hero/             hero-men-main.jpg
│   │   ├── banners/          banner-men-streetwear.jpg
│   │   ├── men/  women/  footwear/  accessories/
│   │   └── _unmatched/       Extra photos not in the catalogue (safe to delete)
│   ├── src/
│   │   ├── components/       Navbar, Footer, ProductCard, ProductImage, Toast
│   │   ├── context/          AuthContext, ShopContext (cart and wishlist)
│   │   ├── layouts/          MainLayout
│   │   ├── pages/            All screens listed above
│   │   ├── services/         api.js, supabase.js
│   │   └── styles/           index.css
│   ├── .env.example
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── config/           env.js, supabase.js
│   │   ├── controllers/      products, shopping, admin, community (reviews and AI)
│   │   ├── middleware/       auth.js (requireAuth, requireAdmin)
│   │   ├── routes/           index.js
│   │   ├── services/         grok.js (AI calls)
│   │   ├── utils/            httpError.js
│   │   └── server.js
│   └── .env.example
├── supabase/
│   ├── schema.sql            Tables, indexes, triggers, helper functions
│   ├── policies.sql          Row Level Security and storage policies
│   └── seed.sql              Starter catalogue (18 products)
├── docs/                     Setup, API, run, and asset guides
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js 18.17 or newer** (check with `node -v`)
- A **Supabase** account (free tier is enough)
- An **xAI API key** from console.x.ai (optional, needed only for AI features)
- A **Render** account (optional, for hosting)
- Git (optional, for version control)

---

## Quick start (local)

Windows PowerShell commands. Use the same steps on macOS or Linux, replacing `\` with `/`.

**1. Set up the database** (see [Supabase setup](#supabase-setup)).

**2. Create the environment files**

```powershell
cd SoulStore-AI\backend
copy .env.example .env

cd ..\frontend
copy .env.example .env
```

Fill in both files. See [Environment variables](#environment-variables).

**3. Start the backend** (first PowerShell window)

```powershell
cd SoulStore-AI\backend
npm install
npm run dev
```

It runs on **http://localhost:5000**. Check it at http://localhost:5000/api/health. You should see `{"ok":true,...}`. The root URL (`/`) shows "No route" by design, because the backend is an API only.

**4. Start the frontend** (second PowerShell window)

```powershell
cd SoulStore-AI\frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

**5. Create an admin account**

Register on the site, then run the admin SQL in [Supabase setup](#supabase-setup), step 6.

Keep both windows open while you use the site.

---

## Environment variables

### `backend/.env`

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No (default `5000`) | Backend port. Render sets this automatically. |
| `FRONTEND_URL` | Yes | Exact frontend address allowed by CORS, with no trailing slash |
| `SUPABASE_URL` | Yes | Project URL from Supabase |
| `SUPABASE_ANON_KEY` | Yes | Anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | **Secret.** Backend only. Never put it in the frontend. |
| `XAI_API_KEY` | For AI | Grok API key |
| `XAI_MODEL` | No (default `grok-3-mini`) | Grok model name |
| `TRYON_API_URL` | Optional | Virtual try-on provider endpoint |
| `TRYON_API_KEY` | Optional | Virtual try-on provider key |
| `SHIPPING_FEE` | No (default `99`) | Shipping charge in rupees |
| `FREE_SHIPPING_ABOVE` | No (default `2999`) | Order value for free shipping |

### `frontend/.env`

| Variable | Required | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Same Project URL as the backend |
| `VITE_SUPABASE_ANON_KEY` | Yes | Anon public key |
| `VITE_API_BASE_URL` | Local: leave empty. Render: backend URL. | Where API calls go |
| `VITE_FRONTEND_URL` | No | Informational |

**Rules**
- Keep the Project URL and anon key the same in both files.
- The service_role key goes only in `backend/.env`.
- Vite reads `VITE_` values at startup (local) or at build time (Render). Restart the dev server or redeploy after changing them.
- Never commit `.env` files. `.gitignore` already excludes them.

---

## Supabase setup

1. Create a project at supabase.com and save the database password.
2. Open **SQL Editor** and run these files, in this order, pasting each file's contents and clicking **Run**:
   1. `supabase/schema.sql`
   2. `supabase/policies.sql`
   3. `supabase/seed.sql`
3. Open **Authentication → Providers → Email**. Keep Email enabled. For local testing, turn off **Confirm email**.
4. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key
5. Paste these into the `.env` files as described above.
6. **Make an admin.** Register on the site first, then run this with your own email:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

   Sign out and back in. The **Admin** link appears.

**What the SQL creates**
- Tables for profiles, categories, products, images, variants, cart, wishlist, addresses, orders, order items, payments, reviews, preferences, and AI conversations
- A trigger that creates a profile, cart, and wishlist for every new user
- Row Level Security so customers only see their own data, and only admins change products, stock, and order status

---

## Storage and product images

- Photos live in `frontend/public/assets/` and are served with the app. The seed data points to them by path, for example `/assets/men/bomber-jacket.jpg`.
- Filenames must match the seed data exactly. `docs/ASSET_MANIFEST.md` lists every expected file.
- A missing photo shows a labelled placeholder box with the expected filename, so the store still works.
- A `product-images` storage bucket is created by `policies.sql` for uploads later. The current admin screen doesn't upload photos yet.
- Keep images as JPEG, around 1200 × 1600 px for products and 16:7 for banners, and under about 300 KB each.

To add a product, add its photo, add an entry to the seed or insert it from the admin screen, and make sure the filename matches.

---

## Authentication configuration

- Sign-up stores the full name in user metadata. The database trigger creates the profile.
- The frontend signs users in with the anon key. The backend checks each request's access token with Supabase.
- Admin routes check `profiles.role = 'admin'` on the backend.
- To require email confirmation, turn on **Confirm email** in Supabase and set your site URL under **Authentication → URL Configuration**.

---

## AI configuration

1. Create an API key at console.x.ai.
2. Put it in `backend/.env` as `XAI_API_KEY`.
3. Set `XAI_MODEL` to a model listed on console.x.ai. The default is `grok-3-mini`.
4. Restart the backend.

**Test the key from PowerShell** (replace the key with yours):

```powershell
$body = @{ model = "grok-3-mini"; messages = @(@{ role = "user"; content = "Say hi" }) } | ConvertTo-Json -Depth 5; Invoke-RestMethod -Uri https://api.x.ai/v1/chat/completions -Method Post -Headers @{ Authorization = "Bearer sk-your-key" } -ContentType "application/json" -Body $body
```

A reply containing `choices` means the key and model work.

**Virtual try-on** is off until you choose a provider. Set `TRYON_API_URL` and `TRYON_API_KEY`. The request format in `backend/src/controllers/community.js` may need adjusting for your provider.

---

## API overview

All routes start with `/api`. Protected routes need `Authorization: Bearer <access token>`.

| Area | Examples |
|---|---|
| Health | `GET /api/health` |
| Catalogue | `GET /api/products?gender=&category=&q=&min=&max=&sort=`, `GET /api/products/:slug`, `GET /api/categories` |
| Reviews | `GET/POST /api/products/:id/reviews` |
| Profile | `GET/PATCH /api/me` |
| Cart | `GET/POST /api/cart`, `PATCH/DELETE /api/cart/items/:id` |
| Wishlist | `GET/POST /api/wishlist`, `DELETE /api/wishlist/:productId` |
| Orders | `GET/POST /api/orders`, `GET /api/orders/:id` |
| AI | `POST /api/ai/stylist`, `/api/ai/outfits`, `/api/ai/chat`, `/api/ai/try-on` |
| Admin | `/api/admin/stats`, `/api/admin/products`, `/api/admin/variants/:id/stock`, `/api/admin/orders`, `/api/admin/reviews` |

Errors return JSON in the form `{ "error": "message" }` with an appropriate HTTP status. Full details are in `docs/API_DOCUMENTATION.md`.

---

## Deploying to Render

**Backend (Web Service)**
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `XAI_API_KEY`, `XAI_MODEL`, `FRONTEND_URL` (your frontend address)
- Check: `https://YOUR-BACKEND.onrender.com/api/health`

**Frontend (Static Site)**
- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL` (your backend address, no trailing slash)
- Rewrite rule: Source `/*`, Destination `/index.html`, Action **Rewrite**

**Supabase**
- Set **Authentication → URL Configuration → Site URL** to your frontend address.

**After changing any `VITE_` variable**, use **Clear build cache & deploy** on the frontend.

**Free-tier note:** Render's free services sleep after about 15 minutes without traffic. The first request afterwards can take 30–60 seconds. To keep the backend awake, use a free uptime monitor (such as UptimeRobot) to ping `/api/health` every 5 minutes.

---

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| "Cannot reach the SoulStore server" | Backend is asleep, stopped, or the wrong URL. Check `/api/health` on the backend. On Render, confirm `VITE_API_BASE_URL`, then clear the build cache and redeploy. |
| Request to your frontend's own address under `/api/` | `VITE_API_BASE_URL` wasn't applied. Set it and redeploy. |
| CORS error in the browser console | `FRONTEND_URL` on the backend doesn't match the frontend address exactly. |
| "Request failed (500)" or the backend window shows `ReferenceError` | A code file still uses an old name. Search the backend for leftover references. |
| "AI is not configured" | `XAI_API_KEY` is missing on the backend. |
| "The AI service could not respond" | Wrong key, wrong model name, or no credits. Run the key test in [AI configuration](#ai-configuration). |
| Empty product list | The seed didn't run, or the Supabase keys are wrong. |
| Admin link missing | Your profile role isn't `admin`. Run the SQL in [Supabase setup](#supabase-setup), step 6, then sign out and back in. |
| Grey box that says "missing:" | The photo filename doesn't match. See `docs/ASSET_MANIFEST.md`. |
| Red errors from `dashboard.render.com`, `content.js`, or `gravatar.com` in the console | Not from SoulStore. Render's dashboard, a browser extension, and a profile picture request. Ignore them. |
| Favicon 404 | Harmless. The site has no icon file yet. |

**Where to look first**
- Backend errors: the terminal running `npm run dev`, or the Render **Logs** tab.
- Frontend errors: browser developer tools (F12), **Console** and **Network** tabs.

---

## Security notes

- The service_role key is secret. It bypasses Row Level Security, so it must only be used on the backend.
- The anon key is public by design. Security comes from the Row Level Security policies in `policies.sql`.
- Rotate any key that has been shared or committed. In Supabase, regenerate it under **Project Settings → API**.
- Use strong passwords for admin accounts.
- Turn on email confirmation before going live.

---

## Known limitations

- **Cash on delivery only.** Online payments are not connected.
- **Checkout is not fully atomic.** If the database fails partway through placing an order, a partial order can be left behind. A Postgres function is the recommended fix before launch.
- **Virtual try-on needs a provider.** Until one is configured, the feature shows a "not configured" message.
- **AI replies depend on the model.** Answers can vary, and the outfit suggestions are limited to the products in the catalogue.
- **No photo upload in the admin screen yet.** Product photos are added as files.
- **Admin inventory editing** is available through the API but has no dedicated screen yet.
- **No automated tests** are included yet.
- **Email notifications** (order confirmation, shipping updates) are not implemented.

---

## Roadmap

- Online payments (UPI, cards, net banking)
- Photo upload from the admin screen, using the `product-images` bucket
- Admin inventory screen per size and colour
- Atomic checkout with a Postgres function
- Order confirmation and status emails
- Automated tests for the API and the main shopping flow
- Address book on the profile page

---

## Documentation index

| File | What it covers |
|---|---|
| `docs/RUN_INSTRUCTIONS.md` | Running locally on Windows |
| `docs/DATABASE_SETUP.md` | Supabase setup and admin account |
| `docs/API_DOCUMENTATION.md` | Full API reference |
| `docs/ASSET_MANIFEST.md` | Every photo the seed data expects |


---

## Architecture

```
        Browser (React + Vite)
               │
               │  /api/*  (dev: Vite proxy · Render: VITE_API_BASE_URL)
               ▼
   Express API (backend/src)
     ├─ middleware: requireAuth → verifies Supabase access token
     │              requireAdmin → checks profiles.role = 'admin'
     ├─ controllers: products · shopping · admin · community
     ├─ services:    grok.js → xAI Grok API
     │
     ├──► Supabase PostgreSQL  (service_role key, bypasses RLS)
     └──► Supabase Auth        (token verification)

   Browser ──► Supabase (anon key)  → sign-in and session only
```

**Why it's split this way**
- The browser never talks to the database directly for business data. All shopping and admin actions go through the Express API, which checks permissions before writing.
- The browser does use the anon key for sign-in, so Supabase Auth issues the session token that the API checks.
- Row Level Security is a second line of defence. If a query ever reaches the database with the anon key, the policies still limit what it can read or change.

---

## Data model

| Table | Purpose | Key relationships |
|---|---|---|
| `profiles` | One row per user: name, phone, role | Created automatically on sign-up |
| `categories` | Product groups (T-Shirts, Jeans, Footwear…) | Each product belongs to one category |
| `products` | Name, slug, price, gender, flags (new, best seller, active) | Belongs to a category |
| `product_images` | Photos for a product, with a primary flag and order | Many per product |
| `product_variants` | One row per size and colour, with its own stock | Unique per product, size, and colour |
| `carts` / `cart_items` | One cart per user, with quantities per variant | Quantity limited to 1–20 |
| `wishlists` / `wishlist_items` | One wishlist per user | Unique per product |
| `addresses` | Saved delivery addresses | Belongs to a user |
| `orders` / `order_items` | Order header and the items at the price paid | Items keep the product name and price as they were |
| `payments` | Payment method and status for each order | One per order |
| `reviews` | Star rating and text | One per user per product |
| `user_preferences` | Saved style and colour preferences | One per user |
| `ai_conversations` / `ai_messages` | Chatbot history | Belongs to a user |

**Notes**
- Order items store the product name, size, colour, and price at the time of purchase. Later price changes don't affect old orders.
- Stock is stored per variant, and `products.stock_total` is a summary field.
- Deleting a product removes its images, variants, and wishlist entries. Old order items keep their saved details.

---

## User flows

**Shopping**
1. Browse the homepage or a category.
2. Open a product, choose a colour and size.
3. Add to bag. The bag count in the header updates.
4. Open the bag, adjust quantities, and check the total.
5. Checkout: enter the delivery address and place the order.
6. The order appears in **Orders**, with status `placed`.

**Account**
1. Register with name, email, and password.
2. Sign in. The header shows Orders, Profile, and Sign out.
3. Update your name and phone on **Profile**.

**Admin**
1. Sign in as an admin. The **Admin** link appears.
2. **Overview:** check totals and sales by day.
3. **Products:** add or delete products, and see stock per product.
4. **Orders:** change an order's status from `placed` to `confirmed`, `shipped`, `delivered`, or `cancelled`.
5. **Reviews:** remove inappropriate reviews.

**AI Studio**
1. Open `/ai-studio` and choose a tab.
2. Choose your options and click the action button.
3. The answer appears in the panel. Chatbot messages are saved for signed-in users.

---

## Test checklist

Use this list before showing the project or deploying it. Tick each item as you go.

**Setup**
- [ ] `schema.sql`, `policies.sql`, and `seed.sql` run without errors
- [ ] `/api/health` returns `"ok": true`
- [ ] The homepage loads with photos and product rows

**Catalogue**
- [ ] `/men`, `/women`, `/footwear`, and `/accessories` each show products
- [ ] Search finds a product by name
- [ ] Price filter and sort both change the list
- [ ] A product page shows sizes, colours, and the correct photo

**Shopping (signed in)**
- [ ] Add to bag shows the item in the cart
- [ ] Changing quantity updates the total
- [ ] Removing an item updates the total
- [ ] Wishlist heart saves and removes a product
- [ ] Checkout creates an order, and the bag empties
- [ ] The order appears in Orders with the correct total

**Account**
- [ ] Register creates an account
- [ ] Sign out, then sign in again works
- [ ] Opening `/cart` while signed out redirects to sign-in
- [ ] Profile changes save

**Admin**
- [ ] A normal user can't open `/admin`
- [ ] An admin sees the dashboard with correct totals
- [ ] Changing an order status saves
- [ ] Deleting a review removes it

**AI**
- [ ] Stylist returns a look using catalogue products
- [ ] Outfit generator returns three outfits
- [ ] Chatbot replies and keeps history
- [ ] Missing key shows the "not configured" message, not a crash

**Responsive layout**
- [ ] Homepage, product page, and checkout work on a phone-sized screen
- [ ] The mobile menu opens and links work

---

## Deployment checklist

- [ ] Supabase tables, policies, and seed are in place
- [ ] Admin account created and confirmed in the database
- [ ] Email confirmation settings match your plan
- [ ] Backend deployed, `/api/health` works
- [ ] `FRONTEND_URL` on the backend matches the frontend address exactly
- [ ] Frontend deployed with `VITE_API_BASE_URL` set to the backend address
- [ ] Rewrite rule `/*` → `/index.html` added on the frontend
- [ ] Supabase **Site URL** set to the frontend address
- [ ] Uptime monitor set to ping `/api/health`, if you use the free tier
- [ ] No `.env` file in the repository (`git status` shows none)
- [ ] All keys rotated if they were ever pasted in a shared place

---

## FAQ

**Do I need Supabase to see the store?**
Yes. The product list and sign-in both come from Supabase. Without it, most pages show a loading state or an error.

**Do I need an AI key?**
No. The shop works without one. Only the AI Studio needs `XAI_API_KEY`. Without it, those features show a clear "not configured" message.

**Why are there only 18 products?**
The seed data matches the photos that were available when the project was built. Add more products by adding their photos and seed entries, or through the admin screen.

**Why does the first load take a long time on Render?**
The free tier sleeps when idle. Use an uptime monitor, or upgrade the plan. See [Render deployment](#deploying-to-render).

**Can I use my own photos?**
Yes. Put them in the matching `frontend/public/assets/` folder with the filenames in `docs/ASSET_MANIFEST.md`, or change the paths in the seed data.

**Can customers pay online?**
Not yet. Only cash on delivery is available. Adding online payment is on the roadmap.

**Can I change the currency?**
Prices are formatted as Indian rupees (₹) in `frontend/src/services/api.js`, in the `formatINR` function. Change the currency code there.

**How do I make someone an admin?**
Run the SQL in [Supabase setup](#supabase-setup), step 6, with their email. They sign out and back in.

**Where are the AI prompts?**
In `backend/src/controllers/community.js`, in the `STYLIST_SYSTEM` text and the prompts inside each AI function.

**Can I delete `_unmatched`?**
Yes. It only holds photos that weren't used. The site doesn't read from it.

---

## Changing things

| To change | Edit |
|---|---|
| Colours and fonts | `frontend/tailwind.config.js` and `frontend/src/styles/index.css` |
| Homepage rows and banners | `frontend/src/pages/Home.jsx` |
| Navigation links | `frontend/src/components/Navbar.jsx` |
| Footer links | `frontend/src/components/Footer.jsx` |
| Shipping fee or free-shipping threshold | `SHIPPING_FEE` and `FREE_SHIPPING_ABOVE` in `backend/.env` |
| Order status options | `ORDER_STATUSES` in `backend/src/controllers/admin.js`, plus the database check constraint in `schema.sql` |
| AI behaviour | `backend/src/controllers/community.js` |
| Grok model | `XAI_MODEL` in `backend/.env` |
| Products | `supabase/seed.sql`, or the admin screen |

If you change a database table, add the change as a new SQL file. Don't edit `schema.sql` on a live database, because it won't run again on an existing project.

---

## Contributing

1. Create a branch for your change.
2. Keep frontend and backend changes separate where possible.
3. Test the [test checklist](#test-checklist) items that your change touches.
4. Don't commit `.env` files, keys, or service_role values.
5. Write a clear commit message that says what changed and why.

**Code style**
- React function components, one per file, in the matching folder.
- Backend routes go through `wrap()` in `backend/src/routes/index.js`, so errors reach the error handler.
- Errors use `HttpError` with a status code and a readable message.
- Keep user-facing messages short and in plain language.

---

## Glossary

| Term | Meaning |
|---|---|
| **Variant** | One size and colour combination of a product, with its own stock |
| **Slug** | The URL-friendly name of a product, such as `oversized-black-tee` |
| **RLS** | Row Level Security. Database rules that limit which rows each user can see or change |
| **Anon key** | Public Supabase key used by the browser |
| **Service-role key** | Secret Supabase key used only by the backend |
| **Access token** | The sign-in token the browser sends with each API request |
| **Seed** | The starter data loaded into the database |
| **Rewrite rule** | A Render setting that sends every page to `index.html` so refreshing works |
| **Cold start** | The delay when a sleeping free server wakes up |

---

## Changelog

**1.0.0**
- First full version: catalogue, cart, wishlist, checkout, orders, reviews, AI Studio, and admin dashboard.
- Grok (xAI) used for AI features.
- Starter catalogue of 18 products with matching photos.
- Hero and streetwear banner added.

---

## Credits

- Layout inspiration from the reference screenshots supplied for the project.
- Icons from [Lucide](https://lucide.dev).
- Typography from [Google Fonts](https://fonts.google.com): Syne, Inter, and Space Mono.
- Backend and database hosting: [Supabase](https://supabase.com) and [Render](https://render.com).
- AI: [xAI](https://x.ai).

Product photos are placeholders for your own images. Only use photos you have rights to.

---

## License

No license has been chosen yet. Add a `LICENSE` file before you share or publish the project, so others know what they may do with it.

---

## Support

For setup problems, check [Troubleshooting](#troubleshooting) first. If the problem continues, open an issue in the repository and include:

- What you did, step by step
- The exact error message
- Which step of the [test checklist](#test-checklist) failed
- Your Node.js version (`node -v`) and operating system

---

Built as a demonstration of a full-stack, AI-assisted fashion store. Replace the placeholder brand text, contact details, and photos before using it commercially.