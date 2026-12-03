-- SoulStore AI: Row Level Security policies
-- Run after schema.sql.
-- Visitors read the public catalogue. Users only touch their own private rows.
-- Admins (profiles.role = 'admin') manage products, inventory and orders.
-- The backend uses the service-role key, which bypasses RLS; the frontend never does.

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.user_preferences enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

-- Profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));
drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles for update using (public.is_admin());

-- Public catalogue: anyone can read, only admins write
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select using (true);
drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select using (is_active or public.is_admin());
drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "images_public_read" on public.product_images;
create policy "images_public_read" on public.product_images for select using (true);
drop policy if exists "images_admin_write" on public.product_images;
create policy "images_admin_write" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "variants_public_read" on public.product_variants;
create policy "variants_public_read" on public.product_variants for select using (true);
drop policy if exists "variants_admin_write" on public.product_variants;
create policy "variants_admin_write" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- Carts (owner only)
drop policy if exists "carts_owner" on public.carts;
create policy "carts_owner" on public.carts for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid());
drop policy if exists "cart_items_owner" on public.cart_items;
create policy "cart_items_owner" on public.cart_items for all
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

-- Wishlists (owner only)
drop policy if exists "wishlists_owner" on public.wishlists;
create policy "wishlists_owner" on public.wishlists for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "wishlist_items_owner" on public.wishlist_items;
create policy "wishlist_items_owner" on public.wishlist_items for all
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()));

-- Addresses (owner only)
drop policy if exists "addresses_owner" on public.addresses;
create policy "addresses_owner" on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Orders: users read their own; only admins change status. Inserts go through the backend.
drop policy if exists "orders_owner_read" on public.orders;
create policy "orders_owner_read" on public.orders for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "orders_admin_write" on public.orders;
create policy "orders_admin_write" on public.orders for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items_owner_read" on public.order_items;
create policy "order_items_owner_read" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
drop policy if exists "order_items_admin_write" on public.order_items;
create policy "order_items_admin_write" on public.order_items for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "payments_owner_read" on public.payments;
create policy "payments_owner_read" on public.payments for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
drop policy if exists "payments_admin_write" on public.payments;
create policy "payments_admin_write" on public.payments for all using (public.is_admin()) with check (public.is_admin());

-- Reviews: public read, owners write their own, admins moderate
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews for select using (true);
drop policy if exists "reviews_owner_write" on public.reviews;
create policy "reviews_owner_write" on public.reviews for insert with check (user_id = auth.uid());
drop policy if exists "reviews_owner_update" on public.reviews;
create policy "reviews_owner_update" on public.reviews for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "reviews_owner_delete" on public.reviews;
create policy "reviews_owner_delete" on public.reviews for delete using (user_id = auth.uid() or public.is_admin());

-- Preferences and AI history (owner only)
drop policy if exists "preferences_owner" on public.user_preferences;
create policy "preferences_owner" on public.user_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "ai_conversations_owner" on public.ai_conversations;
create policy "ai_conversations_owner" on public.ai_conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "ai_messages_owner" on public.ai_messages;
create policy "ai_messages_owner" on public.ai_messages for all
  using (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()));

-- Storage: product images bucket is public-read, admin-write
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "product_images_admin_write" on storage.objects;
create policy "product_images_admin_write" on storage.objects for all
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());
