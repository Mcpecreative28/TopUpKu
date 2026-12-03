-- Jalankan di Supabase: SQL Editor > New query > Run.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  invoice text unique not null,
  game_slug text not null, game_name text not null, item_label text not null,
  account text, method text not null,
  subtotal int not null, discount int not null default 0, fee int not null default 0, total int not null,
  voucher_code text,
  status text not null default 'PENDING' check (status in ('PENDING','PAID','PROCESSING','SUCCESS','FAILED','EXPIRED')),
  idempotency_key uuid unique,
  created_at timestamptz not null default now()
);
-- Satu akun hanya boleh memakai satu kode voucher yang sama satu kali (dijaga di level database).
create table public.voucher_redemptions (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  code text not null,
  order_id uuid references public.orders on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, code)
);

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.voucher_redemptions enable row level security;

create function public.is_admin() returns boolean language sql security definer set search_path = public stable
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

create policy "profil: baca sendiri/admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profil: ubah sendiri" on public.profiles for update using (id = auth.uid());
create policy "order: baca sendiri/admin" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "order: buat sendiri" on public.orders for insert with check (user_id = auth.uid());
create policy "order: ubah status sendiri/admin" on public.orders for update using (user_id = auth.uid() or public.is_admin());
create policy "voucher: baca sendiri/admin" on public.voucher_redemptions for select using (user_id = auth.uid() or public.is_admin());
create policy "voucher: pakai sendiri" on public.voucher_redemptions for insert with check (user_id = auth.uid());

-- Cegah user menaikkan role sendiri: hanya kolom tertentu yang boleh diubah.
revoke update on public.profiles from authenticated;
grant update (name) on public.profiles to authenticated;
revoke update on public.orders from authenticated;
grant update (status) on public.orders to authenticated;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public
as $$ begin insert into public.profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1))); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Jadikan akun admin (setelah mendaftar lewat website):
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'EMAIL_ADMIN_KAMU');
