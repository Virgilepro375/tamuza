-- RLS policies to allow deliverers to view unassigned confirmed orders and their own assigned orders,
-- plus access to related data needed by the deliverer interface.

-- 1) Orders: deliverers can view unassigned confirmed orders and orders assigned to them
create policy "Deliverers can view unassigned confirmed or their orders"
on public.orders
for select
to authenticated
using (
  exists (
    select 1 from public.deliverers d
    where d.user_id = auth.uid()
      and (
        orders.deliverer_id = d.id
        or (orders.deliverer_id is null and orders.status = 'confirmed')
      )
  )
);

-- 2) Restaurants: deliverers can view restaurants for those visible orders
create policy "Deliverers can view restaurants for visible orders"
on public.restaurants
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    join public.deliverers d on d.user_id = auth.uid()
    where o.restaurant_id = restaurants.id
      and (
        o.deliverer_id = d.id
        or (o.deliverer_id is null and o.status = 'confirmed')
      )
  )
);

-- 3) Profiles: deliverers can view customer profiles for those visible orders
create policy "Deliverers can view customer profiles for visible orders"
on public.profiles
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    join public.deliverers d on d.user_id = auth.uid()
    where o.user_id = profiles.id
      and (
        o.deliverer_id = d.id
        or (o.deliverer_id is null and o.status = 'confirmed')
      )
  )
);

-- 4) Order items: deliverers can view order items for those visible orders
create policy "Deliverers can view order items for visible orders"
on public.order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    join public.deliverers d on d.user_id = auth.uid()
    where o.id = order_items.order_id
      and (
        o.deliverer_id = d.id
        or (o.deliverer_id is null and o.status = 'confirmed')
      )
  )
);
