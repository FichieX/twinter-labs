-- Apply once the baseline schema exists. Safe to re-run.
begin;

revoke all on function public.is_cute_admin() from public, anon, authenticated;
grant execute on function public.is_cute_admin() to authenticated;
revoke all on function public.sort_cute_templates(uuid[]) from public, anon, authenticated;
grant execute on function public.sort_cute_templates(uuid[]) to authenticated;

do $$
declare
  table_name text;
  column_names text;
  unexpected_policies text;
begin
  foreach table_name in array array['admins', 'categories', 'templates', 'addons', 'settings', 'orders']
  loop
    -- Extra permissive policies can override these rules. Inspect any unexpected ones before changing access.
    select string_agg(policyname, ', ' order by policyname) into unexpected_policies
    from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = table_name
      and policyname <> 'cute_admin_all'
      and policyname is distinct from case table_name
        when 'categories' then 'cute_public_categories'
        when 'templates' then 'cute_public_templates'
        when 'addons' then 'cute_public_addons'
        when 'settings' then 'cute_public_settings'
        when 'orders' then 'cute_public_order'
      end;
    if unexpected_policies is not null then
      raise exception 'Review additional policies on public.% before applying: %', table_name, unexpected_policies;
    end if;

    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
    select string_agg(quote_ident(attribute.attname), ', ' order by attribute.attnum) into column_names
    from pg_catalog.pg_attribute as attribute
    where attribute.attrelid = format('public.%I', table_name)::regclass
      and attribute.attnum > 0 and not attribute.attisdropped;
    execute format('revoke all privileges (%s) on table public.%I from public, anon, authenticated',
      column_names, table_name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', table_name);
    execute format('drop policy if exists cute_admin_all on public.%I', table_name);
    execute format(
      'create policy cute_admin_all on public.%I for all to authenticated
       using ((select public.is_cute_admin())) with check ((select public.is_cute_admin()))',
      table_name
    );
  end loop;
end;
$$;

drop policy if exists cute_public_categories on public.categories;
drop policy if exists cute_public_templates on public.templates;
drop policy if exists cute_public_addons on public.addons;
drop policy if exists cute_public_settings on public.settings;
drop policy if exists cute_public_order on public.orders;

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

drop policy if exists cute_admin_media on storage.objects;
drop policy if exists cute_media_anon_guard on storage.objects;
drop policy if exists cute_media_member_guard on storage.objects;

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
