-- 우리 집 반려동물 랜선 자랑: 초기 스키마
-- Supabase 대시보드 > SQL Editor에서 이 파일 전체를 실행한 뒤 seed.sql을 실행하세요.

-- ─────────────────────────────────────────────
-- 프로필 (auth.users 1:1)
-- ─────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text not null default '랜선 집사' check (char_length(nickname) between 1 and 20),
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    left(coalesce(
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'nickname', ''),
      '랜선 집사'
    ), 20)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────
-- 반려동물
-- owner_id가 null이면 운영자가 넣은 데모 반려동물
-- ─────────────────────────────────────────────
create table public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,29}$'),
  name text not null check (char_length(name) between 1 and 20),
  species text not null check (species in ('dog', 'cat')),
  breed text not null default '' check (char_length(breed) <= 40),
  gender text not null default '남아' check (gender in ('남아', '여아')),
  birthdate date,
  weight text not null default '' check (char_length(weight) <= 10),
  mbti text not null default '' check (char_length(mbti) <= 20),
  quote text not null default '' check (char_length(quote) <= 80),
  bio text not null default '' check (char_length(bio) <= 500),
  guardian_note text not null default '' check (char_length(guardian_note) <= 150),
  avatar_url text not null default '',
  banner_url text not null default '',
  tags text[] not null default '{}',
  likes text[] not null default '{}',
  dislikes text[] not null default '{}',
  wishlist text[] not null default '{}',
  frame text not null default 'none',
  treat_count integer not null default 0,
  pat_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index pets_owner_idx on public.pets (owner_id);
create index pets_species_idx on public.pets (species);

-- 일자별 간식/쓰담 집계 (랭킹, 오늘의 인기용). 날짜는 한국 시간 기준.
create table public.pet_daily_stats (
  pet_id uuid not null references public.pets on delete cascade,
  day date not null,
  treats integer not null default 0,
  pats integer not null default 0,
  primary key (pet_id, day)
);

create index pet_daily_stats_day_idx on public.pet_daily_stats (day);

-- ─────────────────────────────────────────────
-- 사진
-- challenge_week: 참여한 주간 챌린지의 주 시작일(월요일, KST)
-- ─────────────────────────────────────────────
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets on delete cascade,
  owner_id uuid references public.profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  image_url text not null,
  category text not null check (category in ('산책', '낮잠', '먹방', '애교', '인생샷')),
  caption text not null default '' check (char_length(caption) <= 300),
  location text not null default '' check (char_length(location) <= 30),
  challenge_week date,
  like_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index photos_pet_idx on public.photos (pet_id, created_at desc);
create index photos_created_idx on public.photos (created_at desc);
create index photos_challenge_idx on public.photos (challenge_week, like_count desc);

create table public.photo_likes (
  photo_id uuid not null references public.photos on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (photo_id, user_id)
);

create index photo_likes_created_idx on public.photo_likes (created_at);

-- ─────────────────────────────────────────────
-- 방명록
-- ─────────────────────────────────────────────
create table public.guestbook (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets on delete cascade,
  author_id uuid references public.profiles on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  stamp text not null default '🐾' check (char_length(stamp) <= 8),
  message text not null check (char_length(message) between 1 and 100),
  treat_sent text check (char_length(treat_sent) <= 30),
  like_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index guestbook_pet_idx on public.guestbook (pet_id, created_at desc);

create table public.guestbook_likes (
  entry_id uuid not null references public.guestbook on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  primary key (entry_id, user_id)
);

-- ─────────────────────────────────────────────
-- 알림
-- type = 'treat'인 알림은 읽기 전까지 한 줄로 합산(count)합니다.
-- ─────────────────────────────────────────────
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  pet_id uuid references public.pets on delete cascade,
  type text not null check (type in ('treat', 'guestbook')),
  count integer not null default 1,
  actor_name text,
  message text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, read_at, updated_at desc);

-- ─────────────────────────────────────────────
-- 보상형 광고로 얻은 프로필 꾸미기 아이템
-- ─────────────────────────────────────────────
create table public.user_items (
  user_id uuid not null references public.profiles on delete cascade,
  item_id text not null check (char_length(item_id) <= 30),
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- 제휴 링크 클릭 로그 (수익 분석용)
create table public.affiliate_clicks (
  id bigint generated always as identity primary key,
  query text not null check (char_length(query) <= 60),
  pet_id uuid references public.pets on delete set null,
  source text not null default '' check (char_length(source) <= 20),
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- 트리거: 좋아요 수, 방명록 알림
-- ─────────────────────────────────────────────
create function public.sync_photo_like_count()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update photos set like_count = like_count + 1 where id = new.photo_id;
  else
    update photos set like_count = greatest(like_count - 1, 0) where id = old.photo_id;
  end if;
  return null;
end;
$$;

create trigger photo_likes_count
  after insert or delete on public.photo_likes
  for each row execute function public.sync_photo_like_count();

create function public.sync_guestbook_like_count()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update guestbook set like_count = like_count + 1 where id = new.entry_id;
  else
    update guestbook set like_count = greatest(like_count - 1, 0) where id = old.entry_id;
  end if;
  return null;
end;
$$;

create trigger guestbook_likes_count
  after insert or delete on public.guestbook_likes
  for each row execute function public.sync_guestbook_like_count();

create function public.notify_guestbook()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_owner uuid;
begin
  select owner_id into v_owner from pets where id = new.pet_id;
  if v_owner is not null and v_owner is distinct from new.author_id then
    insert into notifications (user_id, pet_id, type, actor_name, message)
    values (v_owner, new.pet_id, 'guestbook', new.author_name, left(new.message, 60));
  end if;
  return null;
end;
$$;

create trigger guestbook_notify
  after insert on public.guestbook
  for each row execute function public.notify_guestbook();

-- ─────────────────────────────────────────────
-- RPC: 간식 주기 / 쓰담쓰담 (비로그인 방문자도 호출 가능)
-- ─────────────────────────────────────────────
create function public.give_treat(p_pet_id uuid, p_special boolean default false)
returns table (total_treats integer, today_treats integer)
language plpgsql
security definer set search_path = public
as $$
declare
  v_amount integer := case when p_special then 3 else 1 end;
  v_today date := (now() at time zone 'Asia/Seoul')::date;
  v_owner uuid;
begin
  update pets set treat_count = pets.treat_count + v_amount
  where pets.id = p_pet_id
  returning pets.owner_id into v_owner;

  if not found then
    raise exception 'pet not found';
  end if;

  insert into pet_daily_stats (pet_id, day, treats)
  values (p_pet_id, v_today, v_amount)
  on conflict (pet_id, day) do update set treats = pet_daily_stats.treats + excluded.treats;

  if v_owner is not null and v_owner is distinct from auth.uid() then
    update notifications
    set count = notifications.count + v_amount, updated_at = now()
    where notifications.user_id = v_owner
      and notifications.pet_id = p_pet_id
      and notifications.type = 'treat'
      and notifications.read_at is null;

    if not found then
      insert into notifications (user_id, pet_id, type, count)
      values (v_owner, p_pet_id, 'treat', v_amount);
    end if;
  end if;

  return query
    select p.treat_count, s.treats
    from pets p
    join pet_daily_stats s on s.pet_id = p.id and s.day = v_today
    where p.id = p_pet_id;
end;
$$;

create function public.add_pats(p_pet_id uuid, p_count integer)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_amount integer := least(greatest(coalesce(p_count, 1), 1), 30);
  v_today date := (now() at time zone 'Asia/Seoul')::date;
  v_total integer;
begin
  update pets set pat_count = pets.pat_count + v_amount
  where pets.id = p_pet_id
  returning pets.pat_count into v_total;

  if not found then
    raise exception 'pet not found';
  end if;

  insert into pet_daily_stats (pet_id, day, pats)
  values (p_pet_id, v_today, v_amount)
  on conflict (pet_id, day) do update set pats = pet_daily_stats.pats + excluded.pats;

  return v_total;
end;
$$;

-- 기간 랭킹: metric = 'treats' | 'pats' | 'total'
create function public.pet_ranking(p_since date, p_metric text, p_limit integer default 10)
returns table (pet_id uuid, score bigint)
language sql
stable
as $$
  select s.pet_id,
         sum(case p_metric
               when 'treats' then s.treats
               when 'pats' then s.pats
               else s.treats + s.pats
             end)::bigint as score
  from pet_daily_stats s
  where s.day >= p_since
  group by s.pet_id
  having sum(case p_metric
               when 'treats' then s.treats
               when 'pats' then s.pats
               else s.treats + s.pats
             end) > 0
  order by score desc
  limit least(p_limit, 50);
$$;

-- 기간 동안 좋아요를 가장 많이 받은 사진
create function public.photo_ranking(p_since timestamptz, p_limit integer default 10)
returns table (photo_id uuid, score bigint)
language sql
stable
as $$
  select l.photo_id, count(*)::bigint as score
  from photo_likes l
  where l.created_at >= p_since
  group by l.photo_id
  order by score desc
  limit least(p_limit, 50);
$$;

grant execute on function public.give_treat(uuid, boolean) to anon, authenticated;
grant execute on function public.add_pats(uuid, integer) to anon, authenticated;
grant execute on function public.pet_ranking(date, text, integer) to anon, authenticated;
grant execute on function public.photo_ranking(timestamptz, integer) to anon, authenticated;

-- ─────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────
-- RLS 정책은 이 기본 테이블 권한 위에서만 평가된다. Supabase가 프로젝트 생성 시
-- 자동으로 깔아주는 경우도 있지만 그걸 전제하지 않도록 여기서 명시적으로 부여한다
-- (아래 RLS 정책과 컬럼 단위 grant/revoke가 실제 접근 범위를 좁힌다).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.pet_daily_stats enable row level security;
alter table public.photos enable row level security;
alter table public.photo_likes enable row level security;
alter table public.guestbook enable row level security;
alter table public.guestbook_likes enable row level security;
alter table public.notifications enable row level security;
alter table public.user_items enable row level security;
alter table public.affiliate_clicks enable row level security;

create policy "profiles are public" on public.profiles for select using (true);
create policy "update own profile" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "pets are public" on public.pets for select using (true);
create policy "create own pet" on public.pets for insert to authenticated
  with check (owner_id = auth.uid());
create policy "update own pet" on public.pets for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "delete own pet" on public.pets for delete to authenticated
  using (owner_id = auth.uid());

create policy "stats are public" on public.pet_daily_stats for select using (true);

create policy "photos are public" on public.photos for select using (true);
create policy "add photo to own pet" on public.photos for insert to authenticated
  with check (
    owner_id = auth.uid()
    and exists (select 1 from public.pets p where p.id = pet_id and p.owner_id = auth.uid())
  );
create policy "delete own photo" on public.photos for delete to authenticated
  using (owner_id = auth.uid());

create policy "photo likes are public" on public.photo_likes for select using (true);
create policy "like as self" on public.photo_likes for insert to authenticated
  with check (user_id = auth.uid());
create policy "unlike as self" on public.photo_likes for delete to authenticated
  using (user_id = auth.uid());

create policy "guestbook is public" on public.guestbook for select using (true);
create policy "write as self" on public.guestbook for insert to authenticated
  with check (author_id = auth.uid());
create policy "author or pet owner deletes" on public.guestbook for delete to authenticated
  using (
    author_id = auth.uid()
    or exists (select 1 from public.pets p where p.id = pet_id and p.owner_id = auth.uid())
  );

create policy "guestbook likes are public" on public.guestbook_likes for select using (true);
create policy "like entry as self" on public.guestbook_likes for insert to authenticated
  with check (user_id = auth.uid());
create policy "unlike entry as self" on public.guestbook_likes for delete to authenticated
  using (user_id = auth.uid());

create policy "read own notifications" on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy "mark own notifications read" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "read own items" on public.user_items for select to authenticated
  using (user_id = auth.uid());
create policy "receive own items" on public.user_items for insert to authenticated
  with check (user_id = auth.uid());

create policy "anyone logs clicks" on public.affiliate_clicks for insert to anon, authenticated
  with check (true);

-- 집계 컬럼(간식/쓰담/좋아요 수)은 RPC와 트리거만 바꿀 수 있도록 컬럼 단위로 권한을 제한
revoke update on public.pets from anon, authenticated;
grant update (
  slug, name, species, breed, gender, birthdate, weight, mbti, quote, bio, guardian_note,
  avatar_url, banner_url, tags, likes, dislikes, wishlist, frame
) on public.pets to authenticated;

revoke insert on public.pets from anon, authenticated;
grant insert (
  owner_id, slug, name, species, breed, gender, birthdate, weight, mbti, quote, bio, guardian_note,
  avatar_url, banner_url, tags, likes, dislikes, wishlist, frame
) on public.pets to authenticated;

revoke insert on public.photos from anon, authenticated;
grant insert (pet_id, owner_id, title, image_url, category, caption, location, challenge_week)
  on public.photos to authenticated;

revoke insert on public.guestbook from anon, authenticated;
grant insert (pet_id, author_id, author_name, stamp, message, treat_sent)
  on public.guestbook to authenticated;

revoke update on public.profiles from anon, authenticated;
grant update (nickname) on public.profiles to authenticated;

revoke update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ─────────────────────────────────────────────
-- Storage: 사진 업로드 버킷 (공개 읽기, 본인 폴더에만 쓰기)
-- ─────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-media', 'pet-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'pet-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'pet-media' and (storage.foldername(name))[1] = auth.uid()::text);
