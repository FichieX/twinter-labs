-- For projects that ran the earlier seed. Preserve templates linked to orders.
update public.templates
set status = 'hidden'
where slug in ('xmas-promo', 'christmas-advent') and status <> 'hidden';
