-- Supabase SQL Editor에서 그대로 실행하세요.
-- 방명록(guestbook) 테이블과 접근 정책을 생성합니다.

create table if not exists guestbook (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 20),
  message text not null check (char_length(message) between 1 and 300),
  created_at timestamptz not null default now()
);

create index if not exists guestbook_created_at_idx
  on guestbook (created_at desc);

alter table guestbook enable row level security;

-- 누구나 방명록을 읽을 수 있도록 허용
create policy "guestbook_public_read"
  on guestbook for select
  using (true);

-- 누구나 이름/메시지만 새로 남길 수 있도록 허용 (수정·삭제는 정책이 없어 자동 차단됨)
create policy "guestbook_public_insert"
  on guestbook for insert
  with check (
    char_length(name) between 1 and 20
    and char_length(message) between 1 and 300
  );
