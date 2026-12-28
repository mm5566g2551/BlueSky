-- 主城房子擺攤（要在 Supabase 執行一次）
-- 每個分流（ch）的每棟房子（house）一列；物品和金幣都在伺服器上搬，不信任玩家送來的數值
create table if not exists public.bs_shops(
  ch int not null, house int not null,
  owner uuid, owner_name text, name text,
  rent_until timestamptz,
  listings jsonb not null default '[]',
  earn bigint not null default 0,
  log jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key(ch,house));
create table if not exists public.bs_shop_mail(
  id bigserial primary key, owner uuid not null, items jsonb not null default '[]', coins bigint not null default 0,
  created_at timestamptz not null default now());
alter table public.bs_shops enable row level security;
alter table public.bs_shop_mail enable row level security;
revoke all on public.bs_shops from anon, authenticated;
revoke all on public.bs_shop_mail from anon, authenticated;

-- 每棟房子的地段：0 不能租（NPC 商店），1 一般，2 近傳送點，3 熱門（傳送門、噴水池旁）
create or replace function public.bs_house_tier(h int) returns int language sql immutable as $$
  select coalesce(('{1,1,1,1,2,2,3,3,2,1,1,1,1,1,1,2,2,2,2,2,1,1,1,1,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,1,2,3,2,3,3,3,2,2,2,3,3,3,2,2,3,3,2,3,0,1,2,2,2,2,1,1,1,2,1,1,0,1,1,1,1,1,1,2,0,0,0,1,1,1,1,2,2,2,2,2,2,1,1,1,1,2,2,3,3,2,2,1,1,2,2,3,3,2,1,1,1,0,0,0,0,0,0}'::int[])[h+1],0) $$;
create or replace function public.bs_house_rent(h int) returns bigint language sql immutable as $$
  select case bs_house_tier(h) when 3 then 4000 when 2 then 1500 when 1 then 600 else 0 end::bigint $$;

-- 內部：存回角色（每次都更新 trev，舊裝置的存檔不能蓋回來）
create or replace function public.bs_shop_setchar(p_char uuid, d jsonb) returns bigint language plpgsql security definer set search_path to 'public' as $$
declare v bigint := (extract(epoch from clock_timestamp())*1000)::bigint;
begin update bs_chars set data=jsonb_set(d,'{trev}',to_jsonb(v)), updated_at=now() where id=p_char; return v; end $$;
revoke all on function public.bs_shop_setchar(uuid,jsonb) from anon, authenticated, public;

-- 列出一個分流的所有店（不含物品細節）
create or replace function public.bs_shop_list(p_ch int)
returns json language sql security definer set search_path to 'public' as $$
  select coalesce(json_agg(json_build_object('h',house,'n',name,'o',owner_name,'c',jsonb_array_length(listings))),'[]'::json)
  from bs_shops where ch=p_ch and rent_until>now() $$;

-- 一間店的內容；p_char 是自己時多給收入、到期時間
create or replace function public.bs_shop_get(p_token uuid, p_char uuid, p_ch int, p_house int)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); s bs_shops; mine boolean; m json; my json;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  if not exists(select 1 from bs_chars where id=p_char and account_id=acc) then return json_build_object('error','角色不屬於這個帳號'); end if;
  select coalesce(json_agg(json_build_object('id',id,'items',items,'coins',coins)),'[]'::json) into m from bs_shop_mail where owner=p_char;
  select json_build_object('ch',ch,'h',house,'n',name,'until',rent_until,'live',rent_until>now()) into my from bs_shops where owner=p_char order by rent_until desc limit 1;
  select * into s from bs_shops where ch=p_ch and house=p_house;
  mine := found and s.owner=p_char;
  if not found or (s.rent_until<=now() and not mine) then
    return json_build_object('ok',true,'empty',true,'tier',bs_house_tier(p_house),'rent',bs_house_rent(p_house),'mail',m,'my',my); end if;
  return json_build_object('ok',true,'empty',false,'mine',mine,'tier',bs_house_tier(p_house),'rent',bs_house_rent(p_house),
    'n',s.name,'o',s.owner_name,'until',s.rent_until,'live',s.rent_until>now(),'listings',s.listings,
    'earn',case when mine then s.earn else null end,'log',case when mine then s.log else null end,'mail',m,'my',my);
end $$;

-- 租屋／續租（每個角色同時只能有一間店；別人的店到期後才能租，舊物品寄到原店主信箱）
create or replace function public.bs_shop_rent(p_token uuid, p_char uuid, p_ch int, p_house int, p_name text, p_days int)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); c bs_chars; s bs_shops; d jsonb; cost bigint; nm text := btrim(coalesce(p_name,'')); v bigint; other bs_shops;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  if p_ch<1 or p_ch>5 then return json_build_object('error','分流不正確'); end if;
  if bs_house_tier(p_house)=0 then return json_build_object('error','這棟是 NPC 的店，不能租'); end if;
  if p_days not in (1,3,7) then return json_build_object('error','租期只能選 1、3、7 天'); end if;
  if char_length(nm)<1 or char_length(nm)>12 then return json_build_object('error','店名要 1～12 個字'); end if;
  select * into c from bs_chars where id=p_char and account_id=acc for update;
  if not found then return json_build_object('error','角色不屬於這個帳號'); end if;
  select * into other from bs_shops where owner=p_char and rent_until>now() and not (ch=p_ch and house=p_house) limit 1;
  if found then return json_build_object('error','你已經在 '||other.ch||' 分流開了「'||other.name||'」，一個角色只能開一間店'); end if;
  cost := bs_house_rent(p_house)*p_days; d := c.data;
  if coalesce((d->>'coins')::bigint,0) < cost then return json_build_object('error','金幣不夠，需要 '||cost||' 金'); end if;
  select * into s from bs_shops where ch=p_ch and house=p_house for update;
  if found and s.owner is distinct from p_char and s.rent_until>now() then return json_build_object('error','這間已經有人租了'); end if;
  if found and s.owner is distinct from p_char then
    if s.owner is not null and (jsonb_array_length(s.listings)>0 or s.earn>0) then
      insert into bs_shop_mail(owner,items,coins) select s.owner, coalesce(jsonb_agg(e->'it'),'[]'), s.earn from jsonb_array_elements(s.listings) e; end if;
    update bs_shops set owner=p_char, owner_name=coalesce(nullif(c.display_name,''),(select username from bs_accounts where id=acc),''), name=nm, rent_until=now()+make_interval(days=>p_days), listings='[]', earn=0, log='[]', updated_at=now() where ch=p_ch and house=p_house;
  elsif found then
    update bs_shops set name=nm, rent_until=greatest(rent_until,now())+make_interval(days=>p_days), updated_at=now() where ch=p_ch and house=p_house;
  else
    insert into bs_shops(ch,house,owner,owner_name,name,rent_until) values (p_ch,p_house,p_char,coalesce(nullif(c.display_name,''),(select username from bs_accounts where id=acc),''),nm,now()+make_interval(days=>p_days));
  end if;
  d := jsonb_set(d,'{coins}',to_jsonb(coalesce((d->>'coins')::bigint,0)-cost));
  v := bs_shop_setchar(p_char,d);
  return json_build_object('ok',true,'coins',d->'coins','trev',v,'cost',cost);
end $$;

-- 改店名（自己的店）
create or replace function public.bs_shop_rename(p_token uuid, p_char uuid, p_ch int, p_house int, p_name text)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); nm text := btrim(coalesce(p_name,''));
begin
  if acc is null or not exists(select 1 from bs_chars where id=p_char and account_id=acc) then return json_build_object('error','登入已過期'); end if;
  if char_length(nm)<1 or char_length(nm)>12 then return json_build_object('error','店名要 1～12 個字'); end if;
  update bs_shops set name=nm, updated_at=now() where ch=p_ch and house=p_house and owner=p_char;
  if not found then return json_build_object('error','這不是你的店'); end if;
  return json_build_object('ok',true);
end $$;

-- 上架：從背包拿一件裝備放進店裡（最多 8 件）
create or replace function public.bs_shop_put(p_token uuid, p_char uuid, p_ch int, p_house int, p_item text, p_price bigint)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); c bs_chars; s bs_shops; d jsonb; it jsonb; nb jsonb; v bigint;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  if p_price<1 or p_price>99999999 then return json_build_object('error','價格要 1～99,999,999 金'); end if;
  select * into c from bs_chars where id=p_char and account_id=acc for update;
  if not found then return json_build_object('error','角色不屬於這個帳號'); end if;
  select * into s from bs_shops where ch=p_ch and house=p_house and owner=p_char for update;
  if not found or s.rent_until<=now() then return json_build_object('error','店已到期或不是你的店'); end if;
  if jsonb_array_length(s.listings)>=8 then return json_build_object('error','一間店最多擺 8 件'); end if;
  d := c.data;
  select e into it from jsonb_array_elements(coalesce(d->'bag','[]')) e where e->>'id'=p_item limit 1;
  if it is null then return json_build_object('error','這件裝備不在背包裡'); end if;
  select coalesce(jsonb_agg(e),'[]') into nb from jsonb_array_elements(coalesce(d->'bag','[]')) e where e->>'id'<>p_item;
  d := jsonb_set(d,'{bag}',nb);
  update bs_shops set listings=listings||jsonb_build_array(jsonb_build_object('k',p_item,'it',it,'p',p_price)), updated_at=now() where ch=p_ch and house=p_house;
  v := bs_shop_setchar(p_char,d);
  return json_build_object('ok',true,'bag',d->'bag','coins',d->'coins','trev',v);
end $$;

-- 下架（放回背包）；店到期了也可以拿回來
create or replace function public.bs_shop_take(p_token uuid, p_char uuid, p_ch int, p_house int, p_k text)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); c bs_chars; s bs_shops; d jsonb; it jsonb; v bigint;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  select * into c from bs_chars where id=p_char and account_id=acc for update;
  if not found then return json_build_object('error','角色不屬於這個帳號'); end if;
  select * into s from bs_shops where ch=p_ch and house=p_house and owner=p_char for update;
  if not found then return json_build_object('error','這不是你的店'); end if;
  select e->'it' into it from jsonb_array_elements(s.listings) e where e->>'k'=p_k limit 1;
  if it is null then return json_build_object('error','這件已經賣掉或下架了'); end if;
  d := c.data;
  if jsonb_array_length(coalesce(d->'bag','[]'))>=56 then return json_build_object('error','背包滿了'); end if;
  d := jsonb_set(d,'{bag}',coalesce(d->'bag','[]')||jsonb_build_array(it));
  update bs_shops set listings=(select coalesce(jsonb_agg(e),'[]') from jsonb_array_elements(s.listings) e where e->>'k'<>p_k), updated_at=now() where ch=p_ch and house=p_house;
  v := bs_shop_setchar(p_char,d);
  return json_build_object('ok',true,'bag',d->'bag','coins',d->'coins','trev',v);
end $$;

-- 購買：扣買家金幣、物品進買家背包；店主的收入先存在店裡（扣 5% 稅），離線也能賣
create or replace function public.bs_shop_buy(p_token uuid, p_char uuid, p_ch int, p_house int, p_k text, p_price bigint)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); c bs_chars; s bs_shops; d jsonb; l jsonb; v bigint; net bigint;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  select * into c from bs_chars where id=p_char and account_id=acc for update;
  if not found then return json_build_object('error','角色不屬於這個帳號'); end if;
  select * into s from bs_shops where ch=p_ch and house=p_house for update;
  if not found or s.rent_until<=now() then return json_build_object('error','這間店已經關了'); end if;
  if s.owner=p_char then return json_build_object('error','不能買自己的東西，要拿回請按下架'); end if;
  select e into l from jsonb_array_elements(s.listings) e where e->>'k'=p_k limit 1;
  if l is null then return json_build_object('error','這件已經被買走了'); end if;
  if (l->>'p')::bigint<>p_price then return json_build_object('error','店主剛改了價格，請重新看一次'); end if;
  d := c.data;
  if coalesce((d->>'coins')::bigint,0) < p_price then return json_build_object('error','金幣不夠'); end if;
  if jsonb_array_length(coalesce(d->'bag','[]'))>=56 then return json_build_object('error','背包滿了'); end if;
  net := p_price - p_price*5/100;
  d := jsonb_set(jsonb_set(d,'{bag}',coalesce(d->'bag','[]')||jsonb_build_array(l->'it')),'{coins}',to_jsonb(coalesce((d->>'coins')::bigint,0)-p_price));
  update bs_shops set listings=(select coalesce(jsonb_agg(e),'[]') from jsonb_array_elements(s.listings) e where e->>'k'<>p_k),
    earn=earn+net,
    log=(jsonb_build_array(jsonb_build_object('n',l->'it'->>'name','p',p_price,'b',coalesce(nullif(c.display_name,''),''),'t',extract(epoch from now())::bigint))||s.log)-10,
    updated_at=now() where ch=p_ch and house=p_house;
  v := bs_shop_setchar(p_char,d);
  return json_build_object('ok',true,'bag',d->'bag','coins',d->'coins','trev',v,'got',l->'it');
end $$;

-- 領收入和信箱（店到期被別人租走時，物品和收入會寄到這裡）
create or replace function public.bs_shop_claim(p_token uuid, p_char uuid)
returns json language plpgsql security definer set search_path to 'public' as $$
declare acc uuid := bs_session(p_token); c bs_chars; d jsonb; got bigint := 0; bag jsonb; r record; x jsonb; left_items jsonb; n int := 0; v bigint;
begin
  if acc is null then return json_build_object('error','登入已過期，請重新登入'); end if;
  select * into c from bs_chars where id=p_char and account_id=acc for update;
  if not found then return json_build_object('error','角色不屬於這個帳號'); end if;
  d := c.data; bag := coalesce(d->'bag','[]');
  select coalesce(sum(earn),0) into got from bs_shops where owner=p_char;
  update bs_shops set earn=0 where owner=p_char and earn>0;
  for r in select * from bs_shop_mail where owner=p_char order by id for update loop
    got := got + r.coins; left_items := '[]';
    for x in select * from jsonb_array_elements(r.items) loop
      if jsonb_array_length(bag)<56 then bag := bag||jsonb_build_array(x); n := n+1; else left_items := left_items||jsonb_build_array(x); end if;
    end loop;
    if jsonb_array_length(left_items)=0 then delete from bs_shop_mail where id=r.id; else update bs_shop_mail set items=left_items, coins=0 where id=r.id; end if;
  end loop;
  d := jsonb_set(jsonb_set(d,'{bag}',bag),'{coins}',to_jsonb(coalesce((d->>'coins')::bigint,0)+got));
  v := bs_shop_setchar(p_char,d);
  return json_build_object('ok',true,'bag',d->'bag','coins',d->'coins','trev',v,'got',got,'items',n);
end $$;

grant execute on function public.bs_shop_list(int) to anon, authenticated;
grant execute on function public.bs_shop_get(uuid,uuid,int,int) to anon, authenticated;
grant execute on function public.bs_shop_rent(uuid,uuid,int,int,text,int) to anon, authenticated;
grant execute on function public.bs_shop_rename(uuid,uuid,int,int,text) to anon, authenticated;
grant execute on function public.bs_shop_put(uuid,uuid,int,int,text,bigint) to anon, authenticated;
grant execute on function public.bs_shop_take(uuid,uuid,int,int,text) to anon, authenticated;
grant execute on function public.bs_shop_buy(uuid,uuid,int,int,text,bigint) to anon, authenticated;
grant execute on function public.bs_shop_claim(uuid,uuid) to anon, authenticated;
