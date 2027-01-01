-- مجر أبو أسد: قاعدة البيانات الأساسية
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  city text default 'بغداد',
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  description text,
  price_iqd bigint not null check (price_iqd > 0),
  category text not null default 'أخرى',
  city text not null default 'العراق',
  image_urls text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'sold', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create index if not exists listings_created_at_idx on public.listings(created_at desc);
create index if not exists listings_category_idx on public.listings(category);
create index if not exists listings_user_id_idx on public.listings(user_id);

-- إنشاء ملف المستخدم تلقائياً عند التسجيل
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;

-- بيانات الملف الشخصية متاحة للقراءة لعرض اسم البائع، والتعديل للمالك فقط
create policy "profiles are readable" on public.profiles
for select to authenticated using (true);
create policy "users insert own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);
create policy "users update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- الإعلانات النشطة متاحة للمستخدمين المسجلين، وكل مستخدم يدير إعلاناته فقط
create policy "active listings readable" on public.listings
for select to authenticated using (status = 'active' or auth.uid() = user_id);
create policy "users create own listings" on public.listings
for insert to authenticated with check (auth.uid() = user_id);
create policy "owners update listings" on public.listings
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owners delete listings" on public.listings
for delete to authenticated using (auth.uid() = user_id);

create policy "users read own favorites" on public.favorites
for select to authenticated using (auth.uid() = user_id);
create policy "users add own favorites" on public.favorites
for insert to authenticated with check (auth.uid() = user_id);
create policy "users remove own favorites" on public.favorites
for delete to authenticated using (auth.uid() = user_id);

-- مخزن صور الإعلانات: عام للعرض، والرفع ضمن مجلد يحمل UUID صاحب الحساب
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images', 'listing-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "listing images public read"
on storage.objects for select
using (bucket_id = 'listing-images');

create policy "users upload to own folder"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "users delete own images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
