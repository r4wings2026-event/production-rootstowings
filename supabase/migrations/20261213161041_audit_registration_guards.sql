-- Audit safeguards. Prepared locally; production application requires explicit approval.
-- Existing registration data is preserved. Event deletion is blocked while history exists.
alter table public.registrations drop constraint registrations_event_id_fkey;
alter table public.registrations add constraint registrations_event_id_fkey
  foreign key (event_id) references public.events(id) on delete restrict;

-- Protect ALL registration mutation paths, including administrative status changes.
create or replace function public.enforce_registration_capacity()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  capacity integer;
  taken bigint;
begin
  -- Stable order avoids opposing event-transfer lock order.
  if tg_op = 'UPDATE' then
    perform id from public.events where id in (new.event_id, old.event_id) order by id for update;
  else
    perform id from public.events where id = new.event_id for update;
  end if;
  if new.status in ('confirmed', 'attended') then
    select max_attendees into capacity from public.events where id = new.event_id;
    select coalesce(sum(attendees_count), 0) into taken from public.registrations
      where event_id = new.event_id and id <> new.id and status in ('confirmed', 'attended');
    if capacity is not null and taken + new.attendees_count > capacity then
      raise exception 'CAPACITY_EXCEEDED';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_registration_capacity() from public, anon, authenticated;
create trigger trg_registration_capacity before insert or update of event_id, status, attendees_count
  on public.registrations for each row execute function public.enforce_registration_capacity();

revoke all on function public.recompute_event_seats() from public, anon, authenticated;
revoke all on function public.generate_reference_code() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_editor() from public, anon;
revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_editor() to authenticated;
grant execute on function public.is_owner() to authenticated;

create or replace function public.enforce_event_capacity()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.max_attendees is not null and new.max_attendees < (
    select coalesce(sum(attendees_count), 0) from public.registrations
    where event_id = new.id and status in ('confirmed', 'attended')
  ) then
    raise exception 'CAPACITY_EXCEEDED';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_event_capacity() from public, anon, authenticated;
create trigger trg_event_capacity before update of max_attendees on public.events
  for each row execute function public.enforce_event_capacity();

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
  v_question jsonb;
  v_answer jsonb;
  v_text text;
begin
  if p_consent is distinct from true then
    raise exception 'CONSENT_REQUIRED';
  end if;

  if p_attendees is null or p_attendees < 1 or p_attendees > 20 then
    raise exception 'INVALID_ATTENDEES';
  end if;

  if p_registrant_type is null or p_registrant_type not in ('self', 'guardian') then
    raise exception 'INVALID_REGISTRANT_TYPE';
  end if;

  v_email_norm := lower(trim(coalesce(p_email, '')));
  if length(v_email_norm) > 254 or v_email_norm !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
    raise exception 'INVALID_EMAIL';
  end if;

  if length(trim(coalesce(p_full_name, ''))) < 2 or length(p_full_name) > 120 then
    raise exception 'INVALID_NAME';
  end if;
  if coalesce(p_phone, '') !~ '^[+]?[0-9 ().-]+$'
    or length(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g')) not between 7 and 15
    or length(p_phone) > 30 then
    raise exception 'INVALID_PHONE';
  end if;
  if jsonb_typeof(coalesce(p_participants, '[]'::jsonb)) <> 'array'
    or jsonb_typeof(coalesce(p_answers, '{}'::jsonb)) <> 'object' then
    raise exception 'INVALID_DETAILS';
  end if;
  if jsonb_array_length(coalesce(p_participants, '[]'::jsonb)) > 20
    or octet_length(coalesce(p_answers, '{}'::jsonb)::text) > 65536 then
    raise exception 'INVALID_DETAILS';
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

  if nullif(trim(v_event.whatsapp_group_url), '') is not null then
    raise exception 'WHATSAPP_REGISTRATION';
  end if;
  if v_event.is_child_event or p_registrant_type = 'guardian' then
    if jsonb_array_length(coalesce(p_participants, '[]'::jsonb)) < p_attendees
      or exists (select 1 from jsonb_array_elements(p_participants) with ordinality as participant(value, n)
        where n <= p_attendees and (jsonb_typeof(value) <> 'object'
          or jsonb_typeof(value->'name') is distinct from 'string'
          or length(trim(coalesce(value->>'name', ''))) not between 1 and 100)) then
      raise exception 'INVALID_PARTICIPANTS';
    end if;
  end if;

  for v_question in select value from jsonb_array_elements(v_event.registration_questions)
  loop
    v_answer := p_answers -> (v_question->>'id');
    v_text := trim(coalesce(p_answers ->> (v_question->>'id'), ''));
    if v_question->>'type' = 'checkbox' then
      if (v_answer is not null and jsonb_typeof(v_answer) <> 'boolean')
        or (v_question->>'required' = 'true' and v_answer is distinct from 'true'::jsonb) then
        raise exception 'INVALID_ANSWERS';
      end if;
    else
      if (v_question->>'required' = 'true' and v_text = '')
        or (v_answer is not null and jsonb_typeof(v_answer) <> 'string')
        or length(v_text) > 4000 then
        raise exception 'INVALID_ANSWERS';
      end if;
      if v_text <> '' and (
        (v_question->>'type' = 'number' and v_text !~ '^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$')
        or (v_question->>'type' = 'select' and not (coalesce(v_question->'options', '[]'::jsonb) ? v_text))
      ) then
        raise exception 'INVALID_ANSWERS';
      end if;
    end if;
  end loop;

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


notify pgrst, 'reload schema';
