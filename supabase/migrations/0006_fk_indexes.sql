-- 0006_fk_indexes.sql
-- Adds covering indexes for remaining foreign keys flagged by Supabase Performance Advisor

create index if not exists idx_event_images_category on public.event_images (category_id);
create index if not exists idx_events_created_by on public.events (created_by);
create index if not exists idx_site_settings_updated_by on public.site_settings (updated_by);
create index if not exists idx_testimonials_event on public.testimonials (event_id);
