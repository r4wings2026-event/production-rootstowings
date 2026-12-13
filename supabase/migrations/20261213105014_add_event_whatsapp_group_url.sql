-- Optional, public per-event WhatsApp group for organizer-managed registration/payment.
alter table public.events
  add column if not exists whatsapp_group_url text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.events'::regclass
      and conname = 'events_whatsapp_group_url_check'
  ) then
    alter table public.events
      add constraint events_whatsapp_group_url_check
      check (
        whatsapp_group_url is null
        or (
          char_length(whatsapp_group_url) <= 500
          and whatsapp_group_url ~ '^https://chat[.]whatsapp[.]com/[A-Za-z0-9_-]+/?([?][^[:space:]#]*)?$'
        )
      );
  end if;
end;
$$;

comment on column public.events.whatsapp_group_url is
  'Optional public WhatsApp group invite. Configured events register and receive payment instructions in this group; the website does not confirm payment or a booking from a link click.';

notify pgrst, 'reload schema';
