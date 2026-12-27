-- BlueSky 角色 ID：和帳號名稱、存檔 JSON 分開，原有角色不需重建。
alter table public.bs_chars add column if not exists display_name text;
alter table public.bs_chars add constraint bs_chars_display_name_format check (
 display_name is null or (
  display_name = normalize(btrim(display_name), NFKC)
  and display_name ~ '^[[:alnum:]_]{2,12}$'
  and lower(display_name) not in ('gm','admin','administrator','bluesky','管理員','官方','未命名')
 )
);
create unique index if not exists bs_chars_display_name_unique on public.bs_chars (lower(display_name)) where display_name is not null;

-- 既有遊戲使用 bs_session 自訂、到期時間檢查的 session，保留相同授權模式。
create or replace function public.bs_char_new(p_token uuid,p_data jsonb) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token);s int;i uuid;n text;
begin
 if a is null then return json_build_object('error','登入已過期，請重新登入'); end if;
 if octet_length(coalesce(p_data::text,'')) > 300000 then return json_build_object('error','存檔太大'); end if;
 -- 舊客戶端及先前離線存檔匯入沒有名稱欄位，保持相容，可在選角畫面補填。
 if p_data ? 'display_name' then
  n:=normalize(btrim(p_data->>'display_name'), NFKC);
  if n is null or n !~ '^[[:alnum:]_]{2,12}$' or lower(n) in ('gm','admin','administrator','bluesky','管理員','官方','未命名')
   then return json_build_object('error','角色 ID 須為 2～12 個字的文字、數字或底線，不可使用官方名稱'); end if;
 end if;
 perform 1 from public.bs_accounts where id=a for update;
 select min(k) into s from generate_series(1,8) k where not exists(select 1 from public.bs_chars where account_id=a and slot=k);
 if s is null then return json_build_object('error','最多只能有 8 個角色'); end if;
 insert into public.bs_chars(account_id,slot,data,display_name) values(a,s,p_data-'display_name',n) returning id into i;
 return json_build_object('id',i,'slot',s,'display_name',n);
exception when unique_violation then
 return json_build_object('error','這個角色 ID 已被使用，請換一個名稱');
end $$;

create or replace function public.bs_chars_list(p_token uuid) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token);r public.bs_accounts;
begin
 if a is null then return json_build_object('error','登入已過期，請重新登入'); end if;
 select * into r from public.bs_accounts where id=a;
 return json_build_object('username',r.username,'gm',r.is_gm,'stash',r.stash,
 'chars',coalesce((select json_agg(json_build_object('id',id,'slot',slot,
  'level',coalesce((data->>'level')::int,1),'job',coalesce(data->>'job','novice'),'pick',coalesce((data->>'pick')::int,0),
  'map',(data->>'map')::int,'updated_at',updated_at,'display_name',display_name) order by slot)
  from public.bs_chars where account_id=a),'[]'::json));
end $$;

create or replace function public.bs_char_load(p_token uuid,p_id uuid) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token);c public.bs_chars;
begin
 if a is null then return json_build_object('error','登入已過期，請重新登入');end if;
 select * into c from public.bs_chars where id=p_id and account_id=a;
 if c.id is null then return json_build_object('error','找不到這個角色');end if;
 return json_build_object('id',c.id,'slot',c.slot,'data',c.data,'links',c.links,'updated_at',c.updated_at,'display_name',c.display_name);
end $$;

-- 補設定舊角色的 ID；不修改 data、links、updated_at，避免覆蓋裝備或進度。
create or replace function public.bs_char_set_name(p_token uuid,p_id uuid,p_name text) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token);n text:=normalize(btrim(p_name),NFKC);
begin
 if a is null then return json_build_object('error','登入已過期，請重新登入');end if;
 if n is null or n !~ '^[[:alnum:]_]{2,12}$' or lower(n) in ('gm','admin','administrator','bluesky','管理員','官方','未命名')
 then return json_build_object('error','角色 ID 須為 2～12 個字的文字、數字或底線，不可使用官方名稱');end if;
 update public.bs_chars set display_name=n where id=p_id and account_id=a and display_name is null;
 if not found then return json_build_object('error','找不到未命名的角色，或已設定過 ID');end if;
 return json_build_object('ok',true,'display_name',n);
exception when unique_violation then return json_build_object('error','這個角色 ID 已被使用，請換一個名稱');
end $$;
revoke execute on function public.bs_char_set_name(uuid,uuid,text) from public;
grant execute on function public.bs_char_set_name(uuid,uuid,text) to anon,authenticated;
