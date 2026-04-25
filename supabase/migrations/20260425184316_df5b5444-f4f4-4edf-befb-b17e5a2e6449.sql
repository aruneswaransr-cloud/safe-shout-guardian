
-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  blood_group text,
  home_address text,
  safe_word text not null default 'help me',
  police_number text not null default '100',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- trusted contacts
create table public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  relationship text,
  created_at timestamptz not null default now()
);
alter table public.trusted_contacts enable row level security;
create policy "own contacts select" on public.trusted_contacts for select using (auth.uid() = user_id);
create policy "own contacts insert" on public.trusted_contacts for insert with check (auth.uid() = user_id);
create policy "own contacts update" on public.trusted_contacts for update using (auth.uid() = user_id);
create policy "own contacts delete" on public.trusted_contacts for delete using (auth.uid() = user_id);

-- trips
create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
alter table public.trips enable row level security;
create policy "own trips select" on public.trips for select using (auth.uid() = user_id);
create policy "own trips insert" on public.trips for insert with check (auth.uid() = user_id);
create policy "own trips update" on public.trips for update using (auth.uid() = user_id);
create policy "own trips delete" on public.trips for delete using (auth.uid() = user_id);

-- alerts
create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid references public.trips(id) on delete set null,
  trigger_type text not null,
  latitude double precision,
  longitude double precision,
  message text,
  created_at timestamptz not null default now()
);
alter table public.alerts enable row level security;
create policy "own alerts select" on public.alerts for select using (auth.uid() = user_id);
create policy "own alerts insert" on public.alerts for insert with check (auth.uid() = user_id);
create policy "own alerts delete" on public.alerts for delete using (auth.uid() = user_id);

-- auto profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
