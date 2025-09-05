
-- 1) Fonctions SECURITY DEFINER pour casser la récursion RLS

create or replace function public.can_deliverer_view_restaurant(p_restaurant_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  with d as (
    select id from public.deliverers where user_id = auth.uid() limit 1
  )
  select exists (
    select 1
    from public.orders o, d
    where o.restaurant_id = p_restaurant_id
      and (
        (o.deliverer_id = d.id)
        or (o.deliverer_id is null and o.status = 'confirmed')
      )
  );
$$;

create or replace function public.can_deliverer_view_profile(p_profile_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  with d as (
    select id from public.deliverers where user_id = auth.uid() limit 1
  )
  select exists (
    select 1
    from public.orders o, d
    where o.user_id = p_profile_id
      and (
        (o.deliverer_id = d.id)
        or (o.deliverer_id is null and o.status = 'confirmed')
      )
  );
$$;

create or replace function public.can_deliverer_view_menu_item(p_menu_item_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  with d as (
    select id from public.deliverers where user_id = auth.uid() limit 1
  )
  select exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    , d
    where oi.menu_item_id = p_menu_item_id
      and (
        (o.deliverer_id = d.id)
        or (o.deliverer_id is null and o.status = 'confirmed')
      )
  );
$$;

-- 2) Réécriture des politiques livreur pour utiliser les fonctions ci‑dessus

-- restaurants
drop policy if exists "Deliverers can view restaurants for visible orders" on public.restaurants;
create policy "Deliverers can view restaurants for visible orders"
on public.restaurants
for select
using (
  public.is_deliverer()
  and public.can_deliverer_view_restaurant(restaurants.id)
);

-- profiles
drop policy if exists "Deliverers can view customer profiles for visible orders" on public.profiles;
create policy "Deliverers can view customer profiles for visible orders"
on public.profiles
for select
using (
  public.is_deliverer()
  and public.can_deliverer_view_profile(profiles.id)
);

-- order_items
drop policy if exists "Deliverers can view items for visible orders" on public.order_items;
create policy "Deliverers can view items for visible orders"
on public.order_items
for select
using (
  public.is_deliverer()
  and public.can_deliverer_view_order(order_items.order_id)
);

-- menu_items
drop policy if exists "Deliverers can view menu items for visible orders" on public.menu_items;
create policy "Deliverers can view menu items for visible orders"
on public.menu_items
for select
using (
  public.is_deliverer()
  and public.can_deliverer_view_menu_item(menu_items.id)
);

-- 3) Politique ciblée pour la langue par défaut (utilisée dès l'écran de login)
-- N'expose que la ligne default_language
create policy "Public can view default language"
on public.platform_settings
for select
using (setting_key = 'default_language');
