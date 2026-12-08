-- 0002_functions.sql
-- Security-definer helper functions, registration RPC, seat counting trigger, and public RPCs

-- Role check helpers
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = (select auth.uid())
  );
$$;

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = (select auth.uid())
      and role in ('owner', 'editor')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = (select auth.uid())
      and role = 'owner'
  );
$$;

-- Public visibility helper for events
create or replace function public.is_event_public(e public.events)
returns boolean
language sql
stable
set search_path = public
as $$
  select e.status in ('published', 'completed')
    and (e.publish_at is null or e.publish_at <= now());
$$;

-- Unambiguous 8-character reference code generator
create or replace function public.generate_reference_code()
returns text
language plpgsql
set search_path = public
as $$
declare
  chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
  i integer;
begin
  for i in 1..8 loop
    code := code || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  end loop;
  return code;
end;
$$;

-- Trigger function to recompute events.seats_taken from confirmed & attended registrations
create or replace function public.recompute_event_seats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_event_id uuid;
begin
  target_event_id := coalesce(new.event_id, old.event_id);

  update public.events
  set seats_taken = coalesce((
    select sum(attendees_count)::integer
    from public.registrations
    where event_id = target_event_id
      and status in ('confirmed', 'attended')
  ), 0)
  where id = target_event_id;

  if tg_op = 'UPDATE' and old.event_id is distinct from new.event_id then
    update public.events
    set seats_taken = coalesce((
      select sum(attendees_count)::integer
      from public.registrations
      where event_id = old.event_id
        and status in ('confirmed', 'attended')
    ), 0)
    where id = old.event_id;
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_registrations_recompute_seats on public.registrations;
create trigger trg_registrations_recompute_seats
  after insert or update or delete on public.registrations
  for each row execute function public.recompute_event_seats();

-- Transactional event registration RPC
create or replace function public.register_for_event(
  p_event_id uuid,
  p_full_name text,
  p_email text,
  p_phone text,
  p_attendees integer,
  p_registrant_type text default 'self',
  p_participants jsonb default '[]'::jsonb,
  p_answers jsonb default '{}'::jsonb,
  p_consent boolean default false
)
returns table (
  registration_id uuid,
  reference_code text,
  status text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events%rowtype;
  v_today_ist date;
  v_taken integer;
  v_status text;
  v_ref text;
  v_reg_id uuid;
  v_email_norm text;
  v_attempts integer := 0;
begin
  if p_consent is distinct from true then
    raise exception 'CONSENT_REQUIRED';
  end if;

  if p_attendees is null or p_attendees < 1 or p_attendees > 20 then
    raise exception 'INVALID_ATTENDEES';
  end if;

  if p_registrant_type not in ('self', 'guardian') then
    raise exception 'INVALID_REGISTRANT_TYPE';
  end if;

  v_email_norm := lower(trim(coalesce(p_email, '')));
  if v_email_norm = '' then
    raise exception 'INVALID_EMAIL';
  end if;

  -- Lock event row to prevent capacity race conditions
  select *
  into v_event
  from public.events
  where id = p_event_id
  for update;

  if not found or not (
    v_event.status in ('published', 'completed')
    and (v_event.publish_at is null or v_event.publish_at <= now())
  ) then
    raise exception 'EVENT_NOT_FOUND';
  end if;

  v_today_ist := (now() at time zone 'Asia/Kolkata')::date;

  if v_event.status = 'completed' or v_event.event_date < v_today_ist then
    raise exception 'EVENT_PAST';
  end if;

  if not v_event.registration_enabled then
    raise exception 'REGISTRATION_DISABLED';
  end if;

  if v_event.registration_opens_at is not null and now() < v_event.registration_opens_at then
    raise exception 'REGISTRATION_NOT_OPEN';
  end if;

  if v_event.registration_closes_at is not null and now() > v_event.registration_closes_at then
    raise exception 'REGISTRATION_CLOSED';
  end if;

  -- Prevent duplicate active registration for the same event + normalized email
  if exists (
    select 1
    from public.registrations r
    where r.event_id = p_event_id
      and r.email_normalized = v_email_norm
      and r.status <> 'cancelled'
  ) then
    raise exception 'DUPLICATE';
  end if;

  -- Calculate seats taken inside lock
  select coalesce(sum(r.attendees_count), 0)::integer
  into v_taken
  from public.registrations r
  where r.event_id = p_event_id
    and r.status in ('confirmed', 'attended');

  if v_event.max_attendees is null or (v_taken + p_attendees) <= v_event.max_attendees then
    v_status := 'confirmed';
  elsif v_event.allow_waitlist then
    v_status := 'waitlisted';
  else
    raise exception 'FULL';
  end if;

  -- Generate unique reference code
  loop
    v_attempts := v_attempts + 1;
    v_ref := public.generate_reference_code();
    exit when not exists (select 1 from public.registrations where registrations.reference_code = v_ref);
    if v_attempts > 20 then
      raise exception 'REF_GENERATION_FAILED';
    end if;
  end loop;

  insert into public.registrations (
    event_id,
    full_name,
    email,
    phone,
    attendees_count,
    registrant_type,
    participants,
    answers,
    status,
    consent,
    payment_status,
    amount_cents,
    reference_code
  ) values (
    p_event_id,
    trim(p_full_name),
    trim(p_email),
    trim(p_phone),
    p_attendees,
    p_registrant_type,
    coalesce(p_participants, '[]'::jsonb),
    coalesce(p_answers, '{}'::jsonb),
    v_status,
    true,
    'not_required',
    v_event.price_cents,
    v_ref
  )
  returning id into v_reg_id;

  return query select v_reg_id, v_ref, v_status;
end;
$$;

grant execute on function public.register_for_event(
  uuid, text, text, text, integer, text, jsonb, jsonb, boolean
) to anon, authenticated;

-- Idempotent newsletter subscription RPC
create or replace function public.subscribe_newsletter(
  p_email text,
  p_source text default 'footer'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_email text := trim(coalesce(p_email, ''));
begin
  if length(v_clean_email) < 5 or length(v_clean_email) > 254 or position('@' in v_clean_email) = 0 then
    raise exception 'INVALID_EMAIL';
  end if;

  insert into public.newsletter_subscribers (email, source)
  values (v_clean_email, coalesce(nullif(trim(p_source), ''), 'footer'))
  on conflict (email_normalized) do nothing;
end;
$$;

grant execute on function public.subscribe_newsletter(text, text) to anon, authenticated;

-- Public contact message submission RPC
create or replace function public.submit_contact_message(
  p_name text,
  p_email text,
  p_phone text default '',
  p_subject text default '',
  p_message text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_name text := trim(coalesce(p_name, ''));
  v_email text := trim(coalesce(p_email, ''));
  v_message text := trim(coalesce(p_message, ''));
begin
  if length(v_name) < 2 or length(v_name) > 120 then
    raise exception 'INVALID_NAME';
  end if;
  if length(v_email) < 5 or length(v_email) > 254 or position('@' in v_email) = 0 then
    raise exception 'INVALID_EMAIL';
  end if;
  if length(v_message) < 10 or length(v_message) > 4000 then
    raise exception 'INVALID_MESSAGE';
  end if;

  insert into public.contact_messages (name, email, phone, subject, message)
  values (
    v_name,
    v_email,
    left(trim(coalesce(p_phone, '')), 40),
    left(trim(coalesce(p_subject, '')), 200),
    v_message
  )
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function public.submit_contact_message(text, text, text, text, text) to anon, authenticated;
