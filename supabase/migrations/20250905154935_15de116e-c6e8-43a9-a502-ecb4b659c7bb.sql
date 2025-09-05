-- Policies to allow deliverers to accept orders and update statuses

-- 1) Allow deliverers to create their own delivery assignments (accept unassigned confirmed orders)
drop policy if exists "Deliverers can create their own assignments" on public.delivery_assignments;

create policy "Deliverers can create their own assignments"
on public.delivery_assignments
for insert
with check (
  -- Must be the current deliverer
  deliverer_id in (
    select id from public.deliverers where user_id = auth.uid()
  )
  and
  -- Only for unassigned, confirmed orders
  order_id in (
    select id from public.orders where deliverer_id is null and status = 'confirmed'
  )
);

-- 2) Allow deliverers to update orders they are assigned to (to set deliverer_id and delivery_status)
drop policy if exists "Deliverers can claim assigned orders" on public.orders;

create policy "Deliverers can claim assigned orders"
on public.orders
for update
using (
  exists (
    select 1
    from public.delivery_assignments da
    join public.deliverers d on d.id = da.deliverer_id
    where da.order_id = orders.id
      and d.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.delivery_assignments da
    join public.deliverers d on d.id = da.deliverer_id
    where da.order_id = orders.id
      and d.user_id = auth.uid()
  )
);