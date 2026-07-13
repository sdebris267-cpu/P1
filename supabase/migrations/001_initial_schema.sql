-- BaalKatha initial schema
-- Tables, indexes, RLS helper functions, RLS policies, and new-user trigger.

create extension if not exists "pgcrypto";

-- ============================================================
-- Tables
-- ============================================================

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  city text,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text unique,
  name text,
  role text not null check (role in ('teacher','parent','admin')),
  school_id uuid references public.schools(id) on delete set null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.children (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  date_of_birth date,
  class text check (class in ('Playgroup','Nursery','LKG','UKG')),
  section text,
  school_id uuid not null references public.schools(id) on delete cascade,
  avatar_url text,
  allergies text,
  emergency_contact text,
  created_at timestamptz not null default now()
);

create table public.guardians (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  relationship text,
  is_primary boolean not null default false,
  pickup_authorized boolean not null default false,
  notification_prefs jsonb not null default '{}'::jsonb,
  unique (child_id, user_id)
);

create table public.attendance_logs (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent','late')),
  arrival_time time,
  departure_time time,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  meal_type text not null check (meal_type in ('tiffin','lunch')),
  portion_eaten text not null check (portion_eaten in ('all','half','few','none')),
  food_items text,
  logged_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.nap_logs (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  duration_min integer,
  sleep_quality text not null check (sleep_quality in ('deep','light','restless','none')),
  logged_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  url text not null,
  thumbnail_url text,
  caption text,
  tag text,
  file_size_kb integer,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  child_id uuid references public.children(id) on delete set null,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  date date not null,
  summary text,
  attendance_status text,
  meal_summary text,
  nap_summary text,
  photo_count integer,
  sent_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null
);

-- ============================================================
-- Indexes
-- ============================================================

create index profiles_school_id_idx on public.profiles (school_id);
create index children_school_id_idx on public.children (school_id);
create index guardians_child_id_idx on public.guardians (child_id);
create index guardians_user_id_idx on public.guardians (user_id);
create index attendance_child_date_idx on public.attendance_logs (child_id, date desc);
create index meal_child_created_idx on public.meal_logs (child_id, created_at desc);
create index nap_child_created_idx on public.nap_logs (child_id, created_at desc);
create index media_child_created_idx on public.media (child_id, created_at desc);
create index messages_pair_idx on public.messages (sender_id, receiver_id, created_at desc);
create index messages_receiver_unread_idx on public.messages (receiver_id) where is_read = false;
create index daily_reports_child_date_idx on public.daily_reports (child_id, date desc);

-- ============================================================
-- RLS helper functions (SECURITY DEFINER to break recursive RLS)
-- ============================================================

create or replace function public.current_school_id()
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select school_id from public.profiles where id = auth.uid();
$$;

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_teacher_of_school(sid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and school_id = sid
      and role in ('teacher','admin')
  );
$$;

create or replace function public.is_guardian_of_child(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.guardians
    where child_id = cid and user_id = auth.uid()
  );
$$;

create or replace function public.can_view_child(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.children c
    where c.id = cid
      and (
        public.is_teacher_of_school(c.school_id)
        or public.is_guardian_of_child(c.id)
      )
  );
$$;

create or replace function public.can_teacher_write_child(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.children c
    where c.id = cid and public.is_teacher_of_school(c.school_id)
  );
$$;

-- ============================================================
-- Enable RLS
-- ============================================================

alter table public.schools         enable row level security;
alter table public.profiles        enable row level security;
alter table public.children        enable row level security;
alter table public.guardians       enable row level security;
alter table public.attendance_logs enable row level security;
alter table public.meal_logs       enable row level security;
alter table public.nap_logs        enable row level security;
alter table public.media           enable row level security;
alter table public.messages        enable row level security;
alter table public.daily_reports   enable row level security;

-- ============================================================
-- Policies: schools
-- Spec: readable by all authenticated users.
-- Also allow insert by authenticated so the teacher signup flow can
-- create a school row. Update/delete are service_role only.
-- ============================================================

create policy schools_select_authenticated on public.schools
  for select to authenticated using (true);

create policy schools_insert_authenticated on public.schools
  for insert to authenticated with check (true);

-- ============================================================
-- Policies: profiles
-- Spec: readable by same-school users, fully editable by self.
-- ============================================================

create policy profiles_select_same_school on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or school_id = public.current_school_id()
  );

create policy profiles_insert_self on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================
-- Policies: children
-- Spec: readable by teachers of same school OR guardian parents;
--       insertable/updatable by teachers of same school.
-- ============================================================

create policy children_select on public.children
  for select to authenticated
  using (
    public.is_teacher_of_school(school_id)
    or public.is_guardian_of_child(id)
  );

create policy children_insert_teacher on public.children
  for insert to authenticated
  with check (public.is_teacher_of_school(school_id));

create policy children_update_teacher on public.children
  for update to authenticated
  using (public.is_teacher_of_school(school_id))
  with check (public.is_teacher_of_school(school_id));

-- ============================================================
-- Policies: attendance_logs / meal_logs / nap_logs / media
-- Spec: readable by teachers of same school OR guardians;
--       insertable by teachers of same school.
-- ============================================================

create policy attendance_select on public.attendance_logs
  for select to authenticated using (public.can_view_child(child_id));

create policy attendance_insert_teacher on public.attendance_logs
  for insert to authenticated with check (public.can_teacher_write_child(child_id));

create policy meal_select on public.meal_logs
  for select to authenticated using (public.can_view_child(child_id));

create policy meal_insert_teacher on public.meal_logs
  for insert to authenticated with check (public.can_teacher_write_child(child_id));

create policy nap_select on public.nap_logs
  for select to authenticated using (public.can_view_child(child_id));

create policy nap_insert_teacher on public.nap_logs
  for insert to authenticated with check (public.can_teacher_write_child(child_id));

create policy media_select on public.media
  for select to authenticated using (public.can_view_child(child_id));

create policy media_insert_teacher on public.media
  for insert to authenticated with check (public.can_teacher_write_child(child_id));

-- daily_reports follows the same access rule as the other logs.
create policy daily_reports_select on public.daily_reports
  for select to authenticated using (public.can_view_child(child_id));

create policy daily_reports_insert_teacher on public.daily_reports
  for insert to authenticated with check (public.can_teacher_write_child(child_id));

create policy daily_reports_update_teacher on public.daily_reports
  for update to authenticated
  using (public.can_teacher_write_child(child_id))
  with check (public.can_teacher_write_child(child_id));

-- ============================================================
-- Policies: messages
-- Spec: readable by sender or receiver.
-- ============================================================

create policy messages_select_participants on public.messages
  for select to authenticated
  using (auth.uid() in (sender_id, receiver_id));

create policy messages_insert_sender on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid());

create policy messages_update_receiver on public.messages
  for update to authenticated
  using (receiver_id = auth.uid())
  with check (receiver_id = auth.uid());

-- ============================================================
-- Policies: guardians
-- Spec: readable by the linked user or teachers of the child's school.
-- Teachers manage the link (invite / edit / remove).
-- ============================================================

create policy guardians_select on public.guardians
  for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.children c
      where c.id = child_id and public.is_teacher_of_school(c.school_id)
    )
  );

create policy guardians_insert_teacher on public.guardians
  for insert to authenticated
  with check (
    exists (
      select 1 from public.children c
      where c.id = child_id and public.is_teacher_of_school(c.school_id)
    )
  );

create policy guardians_update_teacher on public.guardians
  for update to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = child_id and public.is_teacher_of_school(c.school_id)
    )
  )
  with check (
    exists (
      select 1 from public.children c
      where c.id = child_id and public.is_teacher_of_school(c.school_id)
    )
  );

create policy guardians_delete_teacher on public.guardians
  for delete to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = child_id and public.is_teacher_of_school(c.school_id)
    )
  );

-- ============================================================
-- New-user trigger: auto-create a profiles row on auth.users insert.
-- Reads phone / name / role / school_id from raw_user_meta_data.
-- Role defaults to 'parent' when not supplied.
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, phone, name, role, school_id)
  values (
    new.id,
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'name',
    coalesce(new.raw_user_meta_data->>'role', 'parent'),
    nullif(new.raw_user_meta_data->>'school_id', '')::uuid
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
