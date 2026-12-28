-- 面對面交易（要在 Supabase 執行一次）
-- 1. bs_trades：每筆交易一列，雙方各呼叫一次 bs_trade_commit；第二個人呼叫時一次完成轉移
-- 2. bs_trade_status：先呼叫的人用來查結果
-- 3. bs_char_save：交易後舊裝置上的存檔不能把交易結果蓋回去（比對 data.trev）
create table if not exists public.bs_trades(
  id uuid primary key,
  a_char uuid not null, b_char uuid not null,
  a_give jsonb, b_give jsonb,
  a_res jsonb, b_res jsonb,
  status text not null default 'open',
  why text,
  created_at timestamptz not null default now(),
  done_at timestamptz);
alter table public.bs_trades enable row level security;
revoke all on public.bs_trades from anon, authenticated;

create or replace function public.bs_trade_commit(p_token uuid, p_trade uuid, p_char uuid, p_other uuid, p_give jsonb, p_get jsonb)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); t bs_trades; ca bs_chars; cb bs_chars; ga jsonb; gb jsonb;
  da jsonb; db jsonb; ia jsonb := '[]'; ib jsonb := '[]'; ba jsonb; bb jsonb; x jsonb;
  v bigint := (extract(epoch from clock_timestamp())*1000)::bigint; mx int := 56;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  if p_char = p_other then return json_build_object('error','不能跟自己交易'); end if;
  if not exists(select 1 from bs_chars where id=p_char and account_id=acc) then return json_build_object('error','角色不屬於這個帳號'); end if;
  if jsonb_typeof(p_give->'ids')<>'array' or jsonb_array_length(p_give->'ids')>8 or jsonb_typeof(p_get->'ids')<>'array' or jsonb_array_length(p_get->'ids')>8
     or coalesce((p_give->>'coin')::bigint,0)<0 or coalesce((p_get->>'coin')::bigint,0)<0 then return json_build_object('error','交易內容不正確'); end if;
  delete from bs_trades where status='open' and created_at < now()-interval '2 minutes';
  select * into t from bs_trades where id=p_trade for update;
  if not found then
    insert into bs_trades(id,a_char,b_char,a_give,b_give) values (p_trade,p_char,p_other,p_give,p_get);
    return json_build_object('wait',true);
  end if;
  if t.status<>'open' then return json_build_object('error','這筆交易已經結束'); end if;
  if t.a_char=p_char then return json_build_object('wait',true); end if;
  if t.a_char<>p_other or t.b_char<>p_char then return json_build_object('error','交易對象不一致'); end if;
  -- 先呼叫的人記下「a 給的」與「a 要拿的」；後呼叫的人說的要完全對得上
  if t.a_give is distinct from p_get or t.b_give is distinct from p_give then
    update bs_trades set status='fail',why='雙方內容不一致',done_at=now() where id=p_trade;
    return json_build_object('error','雙方交易內容不一致，已取消'); end if;
  select * into ca from bs_chars where id=t.a_char for update;
  select * into cb from bs_chars where id=t.b_char for update;
  if ca.id is null or cb.id is null then return json_build_object('error','找不到角色'); end if;
  ga := t.a_give; gb := t.b_give; da := ca.data; db := cb.data;
  if coalesce((da->>'coins')::bigint,0) < coalesce((ga->>'coin')::bigint,0) or coalesce((db->>'coins')::bigint,0) < coalesce((gb->>'coin')::bigint,0) then
    update bs_trades set status='fail',why='金幣不足',done_at=now() where id=p_trade;
    return json_build_object('error','有人金幣不夠，交易取消'); end if;
  -- 物品內容一律用伺服器存檔裡的，不信任玩家送來的數值
  for x in select * from jsonb_array_elements(coalesce(da->'bag','[]')) loop if (ga->'ids') ? (x->>'id') then ia := ia || jsonb_build_array(x); end if; end loop;
  for x in select * from jsonb_array_elements(coalesce(db->'bag','[]')) loop if (gb->'ids') ? (x->>'id') then ib := ib || jsonb_build_array(x); end if; end loop;
  if jsonb_array_length(ia)<>jsonb_array_length(ga->'ids') or jsonb_array_length(ib)<>jsonb_array_length(gb->'ids') then
    update bs_trades set status='fail',why='物品不在背包',done_at=now() where id=p_trade;
    return json_build_object('error','有物品已經不在背包裡，交易取消'); end if;
  select coalesce(jsonb_agg(e),'[]') into ba from jsonb_array_elements(coalesce(da->'bag','[]')) e where not ((ga->'ids') ? (e->>'id'));
  select coalesce(jsonb_agg(e),'[]') into bb from jsonb_array_elements(coalesce(db->'bag','[]')) e where not ((gb->'ids') ? (e->>'id'));
  ba := ba || ib; bb := bb || ia;
  if jsonb_array_length(ba)>mx or jsonb_array_length(bb)>mx then
    update bs_trades set status='fail',why='背包滿了',done_at=now() where id=p_trade;
    return json_build_object('error','有人背包滿了，交易取消'); end if;
  da := jsonb_set(jsonb_set(jsonb_set(da,'{bag}',ba),'{coins}',to_jsonb(coalesce((da->>'coins')::bigint,0)-coalesce((ga->>'coin')::bigint,0)+coalesce((gb->>'coin')::bigint,0))),'{trev}',to_jsonb(v));
  db := jsonb_set(jsonb_set(jsonb_set(db,'{bag}',bb),'{coins}',to_jsonb(coalesce((db->>'coins')::bigint,0)-coalesce((gb->>'coin')::bigint,0)+coalesce((ga->>'coin')::bigint,0))),'{trev}',to_jsonb(v));
  update bs_chars set data=da, updated_at=now() where id=ca.id;
  update bs_chars set data=db, updated_at=now() where id=cb.id;
  update bs_trades set status='done',done_at=now(),
    a_res=jsonb_build_object('got',ib,'give',ga,'trev',v), b_res=jsonb_build_object('got',ia,'give',gb,'trev',v) where id=p_trade;
  return json_build_object('ok',true,'got',ia,'give',gb,'trev',v);
end $$;

create or replace function public.bs_trade_status(p_token uuid, p_trade uuid, p_char uuid)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); t bs_trades;
begin
  if acc is null then return json_build_object('error','登入已過期'); end if;
  if not exists(select 1 from bs_chars where id=p_char and account_id=acc) then return json_build_object('error','角色不屬於這個帳號'); end if;
  select * into t from bs_trades where id=p_trade;
  if not found then return json_build_object('error','交易已取消或逾時'); end if;
  if t.a_char<>p_char and t.b_char<>p_char then return json_build_object('error','不是你的交易'); end if;
  if t.status='open' then
    if t.created_at < now()-interval '2 minutes' then return json_build_object('error','對方沒有確認，交易逾時取消'); end if;
    return json_build_object('wait',true); end if;
  if t.status='fail' then return json_build_object('error',coalesce(t.why,'交易取消')); end if;
  return (case when t.a_char=p_char then t.a_res else t.b_res end || jsonb_build_object('ok',true))::json;
end $$;

-- 取消：還沒成交、而且是自己這筆，就刪掉
create or replace function public.bs_trade_cancel(p_token uuid, p_trade uuid, p_char uuid)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token);
begin
  if acc is null or not exists(select 1 from bs_chars where id=p_char and account_id=acc) then return json_build_object('error','登入已過期'); end if;
  delete from bs_trades where id=p_trade and status='open' and (a_char=p_char or b_char=p_char);
  return json_build_object('ok',true);
end $$;

-- 存檔：交易過的角色（data.trev 比較新）不讓舊版本蓋回去；清除存檔只有 GM 可以
create or replace function public.bs_char_save(p_token uuid, p_id uuid, p_data jsonb, p_links jsonb)
returns json language plpgsql security definer set search_path to 'public' as $$
declare a uuid := bs_session(p_token); cur jsonb;
begin
  if a is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  if (p_data is null or p_data = '{}'::jsonb or jsonb_typeof(p_data) <> 'object') and not coalesce((select is_gm from bs_accounts where id = a), false) then
    return json_build_object('error','只有 GM 可以清除存檔'); end if;
  if octet_length(coalesce(p_data::text,'')) > 300000 or octet_length(coalesce(p_links::text,'')) > 20000 then return json_build_object('error','存檔太大'); end if;
  select data into cur from bs_chars where id = p_id and account_id = a;
  if not found then return json_build_object('error','找不到這個角色'); end if;
  if p_data is not null and coalesce((cur->>'trev')::bigint,0) > coalesce((p_data->>'trev')::bigint,0) then
    return json_build_object('error','stale','trev',cur->'trev'); end if;
  update bs_chars set data = p_data, links = p_links, updated_at = now() where id = p_id and account_id = a;
  return json_build_object('ok', true);
end $$;

grant execute on function public.bs_trade_commit(uuid,uuid,uuid,uuid,jsonb,jsonb) to anon, authenticated;
grant execute on function public.bs_trade_status(uuid,uuid,uuid) to anon, authenticated;
grant execute on function public.bs_trade_cancel(uuid,uuid,uuid) to anon, authenticated;
