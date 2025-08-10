-- Ensure pgcrypto is available for password hashing used in create_restaurant_user
create extension if not exists pgcrypto with schema public;

-- Categories: fix missing WITH CHECK so INSERT/UPDATE are allowed for admins
drop policy if exists "Only admins can manage categories" on public.categories;

create policy "Admins can manage categories"
  on public.categories
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Menu items: ensure owners and admins can INSERT/UPDATE with proper WITH CHECK
drop policy if exists "Restaurant owners can manage their menu" on public.menu_items;
drop policy if exists "Admins can manage all menu items" on public.menu_items;

create policy "Restaurant owners can manage their menu"
  on public.menu_items
  for all
  to authenticated
  using (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.owner_id = auth.uid()
    )
  );

create policy "Admins can manage all menu items"
  on public.menu_items
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());