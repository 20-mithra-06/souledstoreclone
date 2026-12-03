# SoulStore AI – Smart Fashion Shopping Platform

React + Vite + Tailwind frontend, Express API, and Supabase (PostgreSQL, Auth, Storage, RLS). AI styling uses the Gemini API.

## Features
- Men-first catalogue (48 men's, 20 women's, 10 footwear, 10 accessories) with search, filters, and sorting
- Product pages with sizes, colours, stock, and reviews
- Cart, wishlist, checkout (cash on delivery), and order tracking
- AI Dressing Studio: personal stylist, outfit generator, chatbot, and virtual try-on
- Admin dashboard: stats, products, inventory, orders, and reviews

## Structure
```
SoulStore-AI/
├── frontend/   React app (pages, components, context, services)
├── backend/    Express API (config, controllers, routes, middleware, services)
├── supabase/   schema.sql, policies.sql (RLS), seed.sql
└── docs/       setup, API, run instructions, asset manifest
```

## Quick start
See `docs/RUN_INSTRUCTIONS.md`, then `docs/DATABASE_SETUP.md`.

## Before the app looks complete
- Add the photos listed in `docs/ASSET_MANIFEST.md`.
- Add your Supabase URL and keys, and a Gemini key.
- Choose a virtual try-on provider if you want real try-on previews.

## Not yet included
- Online payment (cash on delivery only)
- Atomic checkout (a database function is recommended before launch)
- Generated product photography (you supply the images)
