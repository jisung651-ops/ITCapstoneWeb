-- 추모 스토리 서비스: 떠나보낸 반려동물을 등록하면 주기적으로 이메일 스토리를 보내준다.
-- 0001_init.sql 실행 후 이 파일을 실행하세요.
-- 주의: 이 파일은 데이터 등록까지만 다룬다. 실제 메일 자동발송(크론 + 메일 발송 서비스
-- 연동)은 별도 작업이 필요하다 — PROGRESS.md의 "추모 스토리 자동발송" 항목 참고.

create table public.memorials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  species text not null default '' check (char_length(species) <= 20),
  avatar_url text not null default '',
  quote text not null default '' check (char_length(quote) <= 80),
  bio text not null default '' check (char_length(bio) <= 1000),
  born_on date,
  passed_on date,
  recipient_email text not null check (recipient_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  frequency text not null default 'monthly' check (frequency in ('monthly', 'quarterly')),
  last_sent_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create index memorials_owner_idx on public.memorials (owner_id, created_at desc);
-- 발송 대상(아직 구독 해지 안 한 것)만 빠르게 찾기 위한 색인. 실제 발송 크론에서 쓰게 된다.
create index memorials_due_idx on public.memorials (frequency, last_sent_at) where unsubscribed_at is null;

alter table public.memorials enable row level security;

create policy "owner reads own memorials" on public.memorials for select to authenticated
  using (owner_id = auth.uid());
create policy "owner creates own memorial" on public.memorials for insert to authenticated
  with check (owner_id = auth.uid());
create policy "owner updates own memorial" on public.memorials for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner deletes own memorial" on public.memorials for delete to authenticated
  using (owner_id = auth.uid());

-- RLS 정책이 평가되려면 먼저 이 기본 권한이 있어야 한다 (0001_init.sql의 GRANT 수정 참고)
grant select, insert, update, delete on public.memorials to authenticated;