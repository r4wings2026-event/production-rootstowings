-- 0003_rls.sql
-- Row Level Security policies and explicit role grants for Roots to Wings Club

grant usage on schema public to anon, authenticated;

grant select on
  public.event_categories,
  public.events,
  public.event_images,
  public.testimonials,
  public.impact_stats,
  public.site_settings,
  public.instagram_posts
to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;

alter table public.admin_users enable row level security;
alter table public.event_categories enable row level security;
alter table public.events enable row level security;
alter table public.event_images enable row level security;
alter table public.registrations enable row level security;
alter table public.testimonials enable row level security;
alter table public.impact_stats enable row level security;
alter table public.site_settings enable row level security;
alter table public.instagram_posts enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- admin_users
create policy "Admins can view admin_users"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

create policy "Owners can manage admin_users"
  on public.admin_users for all
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- event_categories
create policy "Public can read event_categories"
  on public.event_categories for select
  to anon, authenticated
  using (true);

create policy "Editors can manage event_categories"
  on public.event_categories for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

-- events
create policy "Public can read published events"
  on public.events for select
  to anon, authenticated
  using (public.is_event_public(events));

create policy "Admins can read all events"
  on public.events for select
  to authenticated
  using (public.is_admin());

create policy "Editors can manage events"
  on public.events for insert
  to authenticated
  with check (public.is_editor());

create policy "Editors can update events"
  on public.events for update
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

create policy "Editors can delete events"
  on public.events for delete
  to authenticated
  using (public.is_editor());

-- event_images
create policy "Public can read published event_images"
  on public.event_images for select
  to anon, authenticated
  using (
    is_published = true
    and (
      event_id is null
      or exists (
        select 1 from public.events e
        where e.id = event_images.event_id
          and public.is_event_public(e)
      )
    )
  );

create policy "Admins can read all event_images"
  on public.event_images for select
  to authenticated
  using (public.is_admin());

create policy "Editors can insert event_images"
  on public.event_images for insert
  to authenticated
  with check (public.is_editor());

create policy "Editors can update event_images"
  on public.event_images for update
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

create policy "Editors can delete event_images"
  on public.event_images for delete
  to authenticated
  using (public.is_editor());

-- registrations (NO public/anon policies; writes go exclusively through register_for_event RPC)
create policy "Admins can read registrations"
  on public.registrations for select
  to authenticated
  using (public.is_admin());

create policy "Editors can update registrations"
  on public.registrations for update
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

create policy "Editors can delete registrations"
  on public.registrations for delete
  to authenticated
  using (public.is_editor());

-- testimonials
create policy "Public can read published testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins can read all testimonials"
  on public.testimonials for select
  to authenticated
  using (public.is_admin());

create policy "Editors can manage testimonials"
  on public.testimonials for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

-- impact_stats
create policy "Public can read published impact_stats"
  on public.impact_stats for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins can read all impact_stats"
  on public.impact_stats for select
  to authenticated
  using (public.is_admin());

create policy "Editors can manage impact_stats"
  on public.impact_stats for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

-- site_settings
create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Editors can manage site_settings"
  on public.site_settings for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

-- instagram_posts
create policy "Public can read published instagram_posts"
  on public.instagram_posts for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins can read all instagram_posts"
  on public.instagram_posts for select
  to authenticated
  using (public.is_admin());

create policy "Editors can manage instagram_posts"
  on public.instagram_posts for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

-- newsletter_subscribers (NO anon policies; inserts go through subscribe_newsletter RPC)
create policy "Admins can read newsletter_subscribers"
  on public.newsletter_subscribers for select
  to authenticated
  using (public.is_admin());

create policy "Editors can delete newsletter_subscribers"
  on public.newsletter_subscribers for delete
  to authenticated
  using (public.is_editor());

-- contact_messages (NO anon policies; inserts go through submit_contact_message RPC)
create policy "Admins can read contact_messages"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

create policy "Editors can update contact_messages"
  on public.contact_messages for update
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

create policy "Editors can delete contact_messages"
  on public.contact_messages for delete
  to authenticated
  using (public.is_editor());
