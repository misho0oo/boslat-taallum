-- بوصلة التعلم — مخطط قاعدة البيانات (متعدد المعلمين)
-- نفّذي هذا الملف كاملاً من Supabase Dashboard -> SQL Editor -> New query -> Run

create table if not exists teachers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text unique not null,
  school_name text,
  phone text,              -- محجوز لاستعادة كلمة المرور عبر SMS مستقبلاً، غير مستخدم الآن
  created_at timestamptz not null default now()
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  name text not null,
  grade text not null,
  stage text not null,
  v_score int not null,
  a_score int not null,
  r_score int not null,
  k_score int not null,
  dominant_styles text[] not null,
  pct int not null,
  answered_count int not null,
  status text not null,
  created_at timestamptz not null default now()
);

create index if not exists students_teacher_id_idx on students(teacher_id);

alter table teachers enable row level security;
alter table students enable row level security;

-- المعلم يرى ويعدّل صفّه فقط
drop policy if exists "teachers_select_own" on teachers;
create policy "teachers_select_own" on teachers
  for select using (auth.uid() = id);

drop policy if exists "teachers_update_own" on teachers;
create policy "teachers_update_own" on teachers
  for update using (auth.uid() = id);

-- المعلم يرى/يحذف طلابه فقط (لا يوجد تعديل مباشر على استجابات الطلاب في هذا الإصدار)
drop policy if exists "students_select_own" on students;
create policy "students_select_own" on students
  for select using (auth.uid() = teacher_id);

drop policy if exists "students_delete_own" on students;
create policy "students_delete_own" on students
  for delete using (auth.uid() = teacher_id);

-- إرسال الاستبيان لا يتطلب تسجيل دخول الطالب؛ teacher_id يأتي من رابط المعلم
-- ويُقيَّد بمفتاح خارجي صالح (FK) على جدول teachers، فلا يمكن إدراج صف بمعرّف معلم وهمي.
drop policy if exists "students_public_insert" on students;
create policy "students_public_insert" on students
  for insert to anon, authenticated with check (true);

-- إنشاء صف teachers تلقائيًا عند تسجيل مستخدم جديد في Supabase Auth
create or replace function handle_new_teacher()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into teachers (id, name, email, school_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email,
    new.raw_user_meta_data->>'school_name'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_teacher();
