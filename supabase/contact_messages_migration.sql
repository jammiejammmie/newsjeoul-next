-- ============================================================================
-- contact_messages — /contact 문의 저장(2026-11-30 · DEC-040, Netlify Forms 대체)
-- ============================================================================
-- 원칙
--  - 익명(anon)은 INSERT 만 된다. SELECT·UPDATE·DELETE 는 정책이 없어 막힌다(RLS).
--    읽기는 운영자가 service_role 로만(scripts/contact_inbox.mjs).
--  - 서버(app/api/contact/route.ts)가 먼저 검증하지만, DB 도 같은 한도를 한 번 더 건다
--    (누가 anon 키로 표에 바로 넣어도 길이·형식·분당 3건이 지켜지게).
--  - ip_hash = 접속 IP 를 날짜와 섞은 SHA-256(원래 IP 는 저장하지 않음). 같은 IP 분당 3건 제한에만 쓴다.
--  - 보관 6개월: 매일 03:40 KST 에 180일 지난 행 삭제(pg_cron).
-- ============================================================================

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text check (name is null or char_length(name) <= 60),
  reply_email text not null check (char_length(reply_email) <= 254 and reply_email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[a-z]{2,}$'),
  body        text not null check (char_length(btrim(body)) between 5 and 4000),
  ip_hash     text check (ip_hash is null or char_length(ip_hash) = 64)
);

create index if not exists contact_messages_ip_recent on public.contact_messages (ip_hash, created_at desc);

alter table public.contact_messages enable row level security;

-- anon·authenticated: 넣기만. (SELECT 정책 없음 = 읽기 불가)
drop policy if exists contact_messages_insert_anon on public.contact_messages;
create policy contact_messages_insert_anon on public.contact_messages
  for insert to anon, authenticated
  with check (true);

revoke all on public.contact_messages from anon, authenticated;
grant insert (name, reply_email, body, ip_hash) on public.contact_messages to anon, authenticated;

-- 같은 ip_hash 1분 안 3건 넘으면 거절(표를 읽을 수 없는 anon 대신 정의자 권한으로 센다).
create or replace function public.contact_messages_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.ip_hash is not null and (
    select count(*) from public.contact_messages
    where ip_hash = new.ip_hash and created_at > now() - interval '1 minute'
  ) >= 3 then
    raise exception 'rate_limited' using errcode = 'P0429';
  end if;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists contact_messages_rate_limit on public.contact_messages;
create trigger contact_messages_rate_limit
  before insert on public.contact_messages
  for each row execute function public.contact_messages_rate_limit();

-- 보관 6개월(180일) — pg_cron 이 있으면 매일 18:40 UTC(= 03:40 KST) 삭제.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'contact_messages_retention';
    perform cron.schedule('contact_messages_retention', '40 18 * * *',
      $q$delete from public.contact_messages where created_at < now() - interval '180 days'$q$);
  end if;
end $$;

-- 확인
-- select count(*) from public.contact_messages;
-- select jobname, schedule from cron.job where jobname = 'contact_messages_retention';
