begin;

create table public.admins (
  email text primary key check (email = lower(trim(email)) and position('@' in email) > 1)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_zh text not null,
  name_en text not null,
  sort integer not null default 0,
  visible boolean not null default true
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid not null references public.categories(id),
  title_zh text not null,
  title_en text not null,
  tagline_zh text not null default '',
  tagline_en text not null default '',
  description_zh text not null default '',
  description_en text not null default '',
  demo_url text not null default '',
  cover_image text not null default '',
  poster_image text not null default '',
  video_url text not null default '',
  features jsonb not null default '[]' check (jsonb_typeof(features) = 'array'),
  customizable jsonb not null default '[]' check (jsonb_typeof(customizable) = 'array'),
  price_from integer not null default 0 check (price_from >= 0),
  price_note_zh text not null default '',
  price_note_en text not null default '',
  delivery_days integer not null default 3 check (delivery_days > 0),
  badge_zh text not null default '',
  badge_en text not null default '',
  status text not null default 'hidden' check (status in ('live', 'coming_soon', 'hidden')),
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.addons (
  id uuid primary key default gen_random_uuid(),
  name_zh text not null,
  name_en text not null,
  price integer not null default 0 check (price >= 0),
  visible boolean not null default true,
  sort integer not null default 0
);

create table public.settings (
  key text primary key,
  value text not null default ''
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(trim(name)) between 1 and 120),
  contact_method text not null check (contact_method in ('instagram', 'line', 'whatsapp', 'email', 'phone')),
  contact text not null check (length(trim(contact)) between 1 and 200),
  template_id uuid not null references public.templates(id),
  event_date date,
  budget integer check (budget >= 0),
  message text not null default '' check (length(message) <= 4000),
  addons jsonb not null default '[]' check (jsonb_typeof(addons) = 'array' and jsonb_array_length(addons) <= 100),
  status text not null default 'new' check (status in ('new', 'contacted', 'paid', 'done', 'cancelled')),
  admin_note text not null default '',
  privacy_consent boolean not null default false
);

create index orders_created_at_idx on public.orders (created_at desc, id desc);
create index orders_status_created_at_idx on public.orders (status, created_at desc, id desc);

create function public.is_cute_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from auth.users as account
    join public.admins as admin on admin.email = lower(account.email)
    where account.id = (select auth.uid())
      and account.email_confirmed_at is not null
  );
$$;

revoke all on function public.is_cute_admin() from public, anon, authenticated;
grant execute on function public.is_cute_admin() to authenticated;

create function public.touch_cute_template() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger cute_template_updated before update on public.templates
for each row execute function public.touch_cute_template();

do $$
declare
  table_name text;
begin
  foreach table_name in array array['admins', 'categories', 'templates', 'addons', 'settings', 'orders']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', table_name);
    execute format(
      'create policy cute_admin_all on public.%I for all to authenticated
       using ((select public.is_cute_admin())) with check ((select public.is_cute_admin()))',
      table_name
    );
  end loop;
end;
$$;

grant usage on schema public to anon, authenticated;

grant select on public.categories, public.templates, public.addons, public.settings to anon;
create policy cute_public_categories on public.categories for select to anon, authenticated using (
  visible and exists (
    select 1 from public.templates where category_id = categories.id and status = 'live'
  )
);
create policy cute_public_templates on public.templates for select to anon, authenticated using (status = 'live');
create policy cute_public_addons on public.addons for select to anon, authenticated using (visible);
create policy cute_public_settings on public.settings for select to anon, authenticated using (
  key in (
    'ig_handle', 'line_url', 'whatsapp_number', 'order_note_zh', 'order_note_en',
    'hero_title_zh', 'hero_title_en', 'hero_intro_zh', 'hero_intro_en',
    'hero_image', 'hero_image_alt_zh', 'hero_image_alt_en'
  )
);

grant insert (name, contact_method, contact, template_id, event_date, budget, message, addons, privacy_consent)
on public.orders to anon;
create policy cute_public_order on public.orders for insert to anon with check (
  privacy_consent and status = 'new' and admin_note = ''
  and exists (select 1 from public.templates where id = orders.template_id and status = 'live')
);

-- One statement updates the full order with rollback on failure. RLS still applies.
create function public.sort_cute_templates(template_ids uuid[]) returns void
language plpgsql set search_path = ''
as $$
begin
  if not (select public.is_cute_admin()) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  if cardinality(template_ids) is distinct from
      (select count(distinct id) from unnest(template_ids) as input(id)) then
    raise exception 'Template IDs must be unique and non-null';
  end if;
  update public.templates as template
  set sort = (input.position * 10)::integer
  from unnest(template_ids) with ordinality as input(id, position)
  where template.id = input.id;
end;
$$;

revoke all on function public.sort_cute_templates(uuid[]) from public, anon, authenticated;
grant execute on function public.sort_cute_templates(uuid[]) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif',
  'video/mp4', 'video/webm', 'video/quicktime'
])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy cute_admin_media on storage.objects for all to authenticated
using (bucket_id = 'media' and (select public.is_cute_admin()))
with check (bucket_id = 'media' and (select public.is_cute_admin()));

-- Protect this bucket against broader policies that may exist for other buckets.
-- Downloads through the public object URL continue to use Supabase Storage's public bucket access.
create policy cute_media_anon_guard on storage.objects as restrictive for all to anon
using (bucket_id <> 'media')
with check (bucket_id <> 'media');

create policy cute_media_member_guard on storage.objects as restrictive for all to authenticated
using (bucket_id <> 'media' or (select public.is_cute_admin()))
with check (bucket_id <> 'media' or (select public.is_cute_admin()));

commit;
