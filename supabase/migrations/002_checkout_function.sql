-- Places an order in one transaction: checks stock, writes the order,
-- decrements inventory and clears the cart. If anything fails, nothing is saved.
create or replace function public.place_order(
  p_user uuid,
  p_address jsonb,
  p_items jsonb,
  p_subtotal numeric,
  p_shipping numeric
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_number text;
  v_item jsonb;
  v_stock integer;
  v_cart uuid;
begin
  -- 1. Lock each variant and check stock before writing anything
  for v_item in select * from jsonb_array_elements(p_items) loop
    select stock into v_stock
    from public.product_variants
    where id = (v_item->>'variant_id')::uuid
    for update;

    if v_stock is null then
      raise exception 'One of the items is no longer available.';
    end if;
    if v_stock < (v_item->>'quantity')::integer then
      raise exception 'Only % left for %.', v_stock, v_item->>'product_name';
    end if;
  end loop;

  -- 2. Create the order
  v_number := 'SS' || upper(to_hex(extract(epoch from now())::bigint))
              || upper(substr(md5(random()::text), 1, 3));

  insert into public.orders (user_id, order_number, status, subtotal, shipping_fee, total, shipping_address)
  values (p_user, v_number, 'placed', p_subtotal, p_shipping, p_subtotal + p_shipping, p_address)
  returning id into v_order_id;

  -- 3. Copy the items, using the prices and names at the time of purchase
  insert into public.order_items (order_id, product_id, variant_id, product_name, size, color, unit_price, quantity)
  select v_order_id,
         (i->>'product_id')::uuid,
         (i->>'variant_id')::uuid,
         i->>'product_name',
         i->>'size',
         i->>'color',
         (i->>'unit_price')::numeric,
         (i->>'quantity')::integer
  from jsonb_array_elements(p_items) as i;

  -- 4. Reduce stock
  update public.product_variants v
  set stock = v.stock - (i->>'quantity')::integer
  from jsonb_array_elements(p_items) as i
  where v.id = (i->>'variant_id')::uuid;

  -- 5. Record payment (cash on delivery)
  insert into public.payments (order_id, method, status, amount)
  values (v_order_id, 'cod', 'pending', p_subtotal + p_shipping);

  -- 6. Empty the user's cart
  select id into v_cart from public.carts where user_id = p_user;
  delete from public.cart_items where cart_id = v_cart;

  return jsonb_build_object('id', v_order_id, 'order_number', v_number, 'total', p_subtotal + p_shipping);
end;
$$;

-- Only the backend (service role) may call this function
revoke execute on function public.place_order(uuid, jsonb, jsonb, numeric, numeric) from public, anon, authenticated;