create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  appointment_code text not null unique,
  pet_type text not null check (pet_type in ('dog', 'cat')),
  pet_size text not null check (pet_size in ('small', 'medium', 'large')),
  service_type text not null check (service_type in ('bath', 'spa', 'trim', 'style')),
  visit_date date not null,
  contact_name text not null check (length(trim(contact_name)) > 0),
  phone text not null check (length(trim(phone)) > 0),
  estimate_price integer not null check (estimate_price >= 0),
  estimate_duration text not null,
  created_at timestamptz not null default now()
);

alter table public.appointments enable row level security;

create index if not exists appointments_visit_date_idx on public.appointments (visit_date);
create index if not exists appointments_created_at_idx on public.appointments (created_at desc);
create index if not exists appointments_phone_idx on public.appointments (phone);
