-- BlueSky：帳號、登入憑證與雲端存檔。
-- 只建立 bs_ 開頭的資料表和函式，不會動到 ro_ 開頭的 RO 倖存者資料。
-- 資料表全部鎖住，網頁只能透過下面的函式存取；密碼用 bcrypt 加密，不存明文。
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.bs_accounts(
  id uuid primary key default gen_random_uuid(),
  username text not null,
  ukey text not null unique,
  pass_hash text not null,
  is_gm boolean not null default false,
  created_at timestamptz not null default now(),
  last_login timestamptz
);
create table if not exists public.bs_sessions(
  token uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.bs_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now()+interval '180 days'
);
create index if not exists bs_sessions_account on public.bs_sessions(account_id);
create table if not exists public.bs_saves(
  account_id uuid primary key references public.bs_accounts(id) on delete cascade,
  data jsonb,
  links jsonb,
  updated_at timestamptz not null default now()
);
alter table public.bs_accounts enable row level security;
alter table public.bs_sessions enable row level security;
alter table public.bs_saves enable row level security;
revoke all on public.bs_accounts, public.bs_sessions, public.bs_saves from anon, authenticated;

create or replace function public.bs_session(p_token uuid) returns uuid
language sql security definer set search_path = public stable as $$
  select account_id from bs_sessions where token = p_token and expires_at > now()
$$;

create or replace function public.bs_register(p_user text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare u text := btrim(coalesce(p_user,'')); a uuid; t uuid;
begin
  if char_length(u) < 2 or char_length(u) > 16 or u !~ '^[A-Za-z0-9_\u4e00-\u9fff]+$' then
    return json_build_object('error','帳號要 2 到 16 個字，只能用英文、數字、底線或中文');
  end if;
  if char_length(coalesce(p_pass,'')) < 4 or char_length(p_pass) > 64 then
    return json_build_object('error','密碼要 4 到 64 個字');
  end if;
  if exists(select 1 from bs_accounts where ukey = lower(u)) then
    return json_build_object('error','這個帳號已經有人用了');
  end if;
  insert into bs_accounts(username, ukey, pass_hash, last_login)
    values (u, lower(u), crypt(p_pass, gen_salt('bf', 8)), now()) returning id into a;
  insert into bs_sessions(account_id) values (a) returning token into t;
  return json_build_object('token', t, 'username', u, 'gm', false);
end $$;

create or replace function public.bs_login(p_user text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r bs_accounts; t uuid;
begin
  select * into r from bs_accounts where ukey = lower(btrim(coalesce(p_user,'')));
  if r.id is null or r.pass_hash <> crypt(coalesce(p_pass,''), r.pass_hash) then
    perform pg_sleep(0.4);
    return json_build_object('error','帳號或密碼不對');
  end if;
  delete from bs_sessions where account_id = r.id and expires_at < now();
  insert into bs_sessions(account_id) values (r.id) returning token into t;
  update bs_accounts set last_login = now() where id = r.id;
  return json_build_object('token', t, 'username', r.username, 'gm', r.is_gm);
end $$;

create or replace function public.bs_load(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare a uuid := bs_session(p_token); r bs_accounts; s bs_saves;
begin
  if a is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  select * into r from bs_accounts where id = a;
  select * into s from bs_saves where account_id = a;
  return json_build_object('username', r.username, 'gm', r.is_gm, 'data', s.data, 'links', s.links, 'updated_at', s.updated_at);
end $$;

create or replace function public.bs_save(p_token uuid, p_data jsonb, p_links jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare a uuid := bs_session(p_token);
begin
  if a is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  if octet_length(coalesce(p_data::text,'')) > 300000 or octet_length(coalesce(p_links::text,'')) > 20000 then
    return json_build_object('error','存檔太大');
  end if;
  insert into bs_saves(account_id, data, links, updated_at) values (a, p_data, p_links, now())
    on conflict (account_id) do update set data = excluded.data, links = excluded.links, updated_at = now();
  return json_build_object('ok', true);
end $$;

create or replace function public.bs_logout(p_token uuid) returns json
language sql security definer set search_path = public as $$
  delete from bs_sessions where token = p_token returning json_build_object('ok', true)
$$;

revoke all on function public.bs_session(uuid) from public, anon, authenticated;
revoke all on function public.bs_register(text,text), public.bs_login(text,text), public.bs_load(uuid), public.bs_save(uuid,jsonb,jsonb), public.bs_logout(uuid) from public;
grant execute on function public.bs_register(text,text), public.bs_login(text,text), public.bs_load(uuid), public.bs_save(uuid,jsonb,jsonb), public.bs_logout(uuid) to anon, authenticated;

-- ===== 第二版：一個帳號多個角色（最多 8 個）＋帳號共用倉庫 =====
-- 建立語法與函式內容同 Supabase 上的 bs_chars、bs_chars_list、bs_char_new、bs_char_load、
-- bs_char_save、bs_char_delete、bs_stash_save；舊的 bs_save 會同時寫進第 1 個角色。
