begin;

create table public.welcome_cards (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone_number text not null,
  interests text[] not null default '{}',
  prayer text,
  note text,
  note_version integer not null default 0,
  constraint welcome_cards_name_valid check (
    name ~ '[^[:space:]]' and char_length(name) <= 120
  ),
  constraint welcome_cards_phone_valid check (
    char_length(phone_number) <= 40
    and phone_number ~ '^\+?[0-9 ().-]+$'
    and char_length(regexp_replace(phone_number, '[^0-9]', '', 'g')) between 7 and 15
  ),
  constraint welcome_cards_interests_valid check (
    cardinality(interests) <= 4
    and coalesce(array_ndims(interests), 1) = 1
    and interests <@ array['jesus', 'church', 'youth', 'baptism']::text[]
  ),
  constraint welcome_cards_prayer_length check (char_length(prayer) <= 5000),
  constraint welcome_cards_note_length check (char_length(note) <= 5000)
);

create index welcome_cards_inbox_order_idx
on public.welcome_cards (created_at desc, id desc);

create function public.increment_welcome_card_note_version()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.note_version = old.note_version + 1;
  return new;
end;
$$;

create trigger welcome_cards_note_version
before update of note on public.welcome_cards
for each row execute function public.increment_welcome_card_note_version();

alter table public.welcome_cards enable row level security;

revoke all on public.welcome_cards from public, anon, authenticated;
grant insert (name, phone_number, interests, prayer)
on public.welcome_cards to anon, authenticated;
grant select on public.welcome_cards to authenticated;
grant update (note) on public.welcome_cards to authenticated;

create policy "Visitors can submit welcome cards"
on public.welcome_cards for insert to anon, authenticated
with check (true);

create policy "Admins can read welcome cards"
on public.welcome_cards for select to authenticated
using (
  exists (select 1 from public.admin_users
    where lower(admin_users.email) = lower((select auth.jwt() ->> 'email')))
);

create policy "Admins can update welcome card notes"
on public.welcome_cards for update to authenticated
using (
  exists (select 1 from public.admin_users
    where lower(admin_users.email) = lower((select auth.jwt() ->> 'email')))
)
with check (
  exists (select 1 from public.admin_users
    where lower(admin_users.email) = lower((select auth.jwt() ->> 'email')))
);

commit;
