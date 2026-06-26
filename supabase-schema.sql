-- ============================================
-- LAXMI GROUP — SUPABASE SCHEMA (Run in SQL Editor)
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- 1. PROFILES
-- ============================================
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  role text check (role in ('super_admin', 'accountant', 'investor', 'business_partner')),
  assigned_business text check (assigned_business in ('weavetech', 'fashion', 'donzel', 'kidzee', 'laxmi_import')),
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- 2. BUSINESSES
-- ============================================
create table if not exists businesses (
  id text primary key,
  name text not null,
  type text,
  active boolean default true
);

insert into businesses (id, name, type) values
  ('weavetech', 'Laxmi Weavetech', 'import_trading'),
  ('fashion', 'Laxmi Fashion & Enterprise', 'ecommerce_commission'),
  ('donzel', 'Donzel by Dairy Don', 'cafe_franchise'),
  ('kidzee', 'Kidzee', 'investment_tracker'),
  ('laxmi_import', 'Laxmi Import', 'fixed_commission')
on conflict (id) do nothing;

-- ============================================
-- 3. MONTHLY DATA
-- ============================================
create table if not exists monthly_data (
  id uuid default uuid_generate_v4() primary key,
  business_id text references businesses(id),
  month integer check (month between 1 and 12),
  year integer,
  data jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (business_id, month, year)
);

-- ============================================
-- 4. CHINA PURCHASES
-- ============================================
create table if not exists china_purchases (
  id uuid default uuid_generate_v4() primary key,
  business_id text references businesses(id),
  month integer check (month between 1 and 12),
  year integer,
  purchases jsonb default '[]',
  created_at timestamptz default now(),
  unique (business_id, month, year)
);

-- ============================================
-- 5. PENDING ORDERS
-- ============================================
create table if not exists pending_orders (
  id uuid default uuid_generate_v4() primary key,
  business_id text references businesses(id),
  month integer check (month between 1 and 12),
  year integer,
  orders jsonb default '[]',
  created_at timestamptz default now(),
  unique (business_id, month, year)
);

-- ============================================
-- 6. LOAN TRACKER
-- ============================================
create table if not exists loan_tracker (
  id uuid default uuid_generate_v4() primary key,
  month integer check (month between 1 and 12),
  year integer,
  emi_paid numeric default 0,
  topup_paid numeric default 0,
  notes text default '',
  created_at timestamptz default now(),
  unique (month, year)
);

-- ============================================
-- 7. ROW LEVEL SECURITY
-- ============================================

-- Enable RLS
alter table profiles enable row level security;
alter table monthly_data enable row level security;
alter table china_purchases enable row level security;
alter table pending_orders enable row level security;
alter table loan_tracker enable row level security;
alter table businesses enable row level security;

-- Helper: get current user role
create or replace function get_my_role()
returns text language sql security definer stable as $$
  select role from profiles where id = auth.uid();
$$;

-- Helper: get current user assigned_business
create or replace function get_my_business()
returns text language sql security definer stable as $$
  select assigned_business from profiles where id = auth.uid();
$$;

-- PROFILES policies
create policy "Users can view own profile" on profiles for select using (id = auth.uid());
create policy "Super admin views all profiles" on profiles for select using (get_my_role() = 'super_admin');
create policy "Super admin updates all profiles" on profiles for update using (get_my_role() = 'super_admin');

-- BUSINESSES - everyone authenticated can read
create policy "Authenticated can view businesses" on businesses for select using (auth.uid() is not null);

-- MONTHLY DATA policies
create policy "Super admin full access monthly_data" on monthly_data for all using (get_my_role() = 'super_admin');
create policy "Accountant own business" on monthly_data for all using (
  get_my_role() = 'accountant' and business_id = get_my_business()
);
create policy "Investor own business read" on monthly_data for select using (
  get_my_role() = 'investor' and business_id = get_my_business()
);
create policy "Partner read all" on monthly_data for select using (
  get_my_role() = 'business_partner'
);

-- CHINA PURCHASES policies
create policy "Super admin china_purchases" on china_purchases for all using (get_my_role() = 'super_admin');
create policy "Accountant china_purchases" on china_purchases for all using (
  get_my_role() = 'accountant' and business_id = get_my_business()
);
create policy "Partner read china_purchases" on china_purchases for select using (get_my_role() = 'business_partner');

-- PENDING ORDERS policies
create policy "Super admin pending_orders" on pending_orders for all using (get_my_role() = 'super_admin');
create policy "Accountant pending_orders" on pending_orders for all using (
  get_my_role() = 'accountant' and business_id = get_my_business()
);
create policy "Partner read pending_orders" on pending_orders for select using (get_my_role() = 'business_partner');

-- LOAN TRACKER — Super Admin only
create policy "Super admin loan_tracker" on loan_tracker for all using (get_my_role() = 'super_admin');

-- ============================================
-- 8. HELPER FUNCTION for user lookup by email (for admin role assignment)
-- ============================================
create or replace function get_user_id_by_email(email_input text)
returns uuid language sql security definer as $$
  select id from auth.users where email = email_input limit 1;
$$;

-- ============================================
-- DONE! Now:
-- 1. Copy .env.local.example to .env.local
-- 2. Fill in your Supabase URL and anon key
-- 3. Run: npm run dev
-- ============================================
