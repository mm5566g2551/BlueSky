-- One shared account wallet. Preserve each character's cosmetics and other data.
begin;
lock table public.bs_accounts,public.bs_chars in share row exclusive mode;
alter table public.bs_accounts add column if not exists cash_points bigint;
alter table public.bs_chars add column if not exists wallet_session uuid,
 add column if not exists wallet_net bigint not null default 0,
 add column if not exists wallet_seq bigint not null default 0;
update public.bs_accounts a set cash_points=coalesce((select sum(case when c.data#>>'{cash,pts}' ~ '^[0-9]{1,15}$' then (c.data#>>'{cash,pts}')::bigint else 0 end) from public.bs_chars c where c.account_id=a.id),0)
where cash_points is null;
alter table public.bs_accounts alter column cash_points set default 0,alter column cash_points set not null;
create or replace function public.bs_wallet_load(p_token uuid,p_id uuid) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token); c public.bs_chars; b bigint; s uuid:=gen_random_uuid();
begin
 if a is null then return json_build_object('error','登入已過期'); end if;
 select cash_points into b from public.bs_accounts where id=a for update;
 select * into c from public.bs_chars where id=p_id and account_id=a for update;
 if not found then return json_build_object('error','找不到這個角色'); end if;
 update public.bs_chars set wallet_session=s,wallet_net=0,wallet_seq=0 where id=p_id;
 return json_build_object('id',c.id,'slot',c.slot,'data',c.data,'links',c.links,'updated_at',c.updated_at,'display_name',c.display_name,'wallet_balance',b,'wallet_session',s,'previous_session',c.wallet_session,'previous_net',c.wallet_net,'previous_seq',c.wallet_seq);
end $$;
-- Transactionally apply only the outstanding net change. Per-character sequence
-- makes repeated or reordered saves idempotent. A fresh load supersedes a previous session.
create or replace function public.bs_char_save(p_token uuid,p_id uuid,p_data jsonb,p_links jsonb) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token); c public.bs_chars; b bigint; delta bigint; n bigint; q bigint; gm boolean;
begin
 if a is null then return json_build_object('error','登入已過期，請重新登入'); end if;
 select cash_points,is_gm into b,gm from public.bs_accounts where id=a for update;
 if (p_data is null or p_data='{}'::jsonb or jsonb_typeof(p_data)<>'object') and not gm then return json_build_object('error','只有 GM 可以清除存檔'); end if;
 if octet_length(coalesce(p_data::text,''))>300000 or octet_length(coalesce(p_links::text,''))>20000 then return json_build_object('error','存檔太大'); end if;
 select * into c from public.bs_chars where id=p_id and account_id=a for update;
 if not found then return json_build_object('error','找不到這個角色'); end if;
 if p_data is not null and coalesce((c.data->>'trev')::bigint,0)>coalesce((p_data->>'trev')::bigint,0) then return json_build_object('error','stale'); end if;
 if p_data is null then
  update public.bs_chars set data=null,links=null,updated_at=now(),wallet_session=null,wallet_net=0,wallet_seq=0 where id=p_id;
  return json_build_object('ok',true);
 end if;
 if c.wallet_session is not null then
  if p_data#>>'{cash,walletSession}' is distinct from c.wallet_session::text
   or coalesce(p_data#>>'{cash,walletNet}','') !~ '^-?[0-9]{1,15}$'
   or coalesce(p_data#>>'{cash,walletSeq}','') !~ '^[0-9]{1,15}$' then return json_build_object('error','stale'); end if;
  n:=(p_data#>>'{cash,walletNet}')::bigint; q:=(p_data#>>'{cash,walletSeq}')::bigint;
  if q<=c.wallet_seq then return json_build_object('ok',true,'wallet_balance',b,'wallet_net',c.wallet_net); end if;
  delta:=n-c.wallet_net;
 else
  -- Compatibility until a character first opens the new client.
  if p_data#>>'{cash,walletSession}' is not null then return json_build_object('error','stale'); end if;
  delta:=case when p_data#>>'{cash,pts}' ~ '^[0-9]{1,15}$' then (p_data#>>'{cash,pts}')::bigint else 0 end
        -case when c.data#>>'{cash,pts}' ~ '^[0-9]{1,15}$' then (c.data#>>'{cash,pts}')::bigint else 0 end;
  n:=0;q:=0;
 end if;
 if b+delta<0 then return json_build_object('error','wallet_conflict'); end if;
 b:=b+delta;
 update public.bs_accounts set cash_points=b where id=a;
 update public.bs_chars set data=p_data,links=p_links,updated_at=now(),wallet_net=n,wallet_seq=q where id=p_id;
 return json_build_object('ok',true,'wallet_balance',b,'wallet_net',n);
end $$;
-- Claim account-wide grants atomically; never add them again on the client.
create or replace function public.bs_wallet_status(p_token uuid,p_id uuid,p_session uuid) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token); c public.bs_chars; b bigint; g bigint;
begin
 if a is null then return json_build_object('error','登入已過期'); end if;
 select cash_points into b from public.bs_accounts where id=a for update;
 select * into c from public.bs_chars where id=p_id and account_id=a for update;
 if not found or c.wallet_session is distinct from p_session or p_session is null then return json_build_object('error','stale'); end if;
 with claimed as (update public.bs_grants set claimed_at=now() where claimed_at is null and char_id in (select id from public.bs_chars where account_id=a) returning pts)
 select coalesce(sum(pts),0) into g from claimed;
 if g>0 then update public.bs_accounts set cash_points=cash_points+g where id=a returning cash_points into b; end if;
 return json_build_object('wallet_balance',b,'wallet_net',c.wallet_net,'pts',g);
end $$;
-- Older clients can still claim for a legacy character. Once upgraded, refresh instead.
create or replace function public.bs_grant_claim(p_token uuid,p_id uuid) returns json
language plpgsql security definer set search_path='' as $$
declare a uuid:=public.bs_session(p_token); g bigint; s uuid;
begin
 if a is null then return json_build_object('error','登入已過期'); end if;
 perform 1 from public.bs_accounts where id=a for update;
 select wallet_session into s from public.bs_chars where id=p_id and account_id=a for update;
 if not found or s is not null then return json_build_object('pts',0); end if;
 with claimed as (update public.bs_grants set claimed_at=now() where char_id=p_id and claimed_at is null returning pts)
 select coalesce(sum(pts),0) into g from claimed;
 -- Store the grant in the account exactly once, even if an old client closes.
 if g>0 then update public.bs_accounts set cash_points=cash_points+g where id=a; end if;
 return json_build_object('pts',0);
end $$;
-- Retire single-character legacy write API; current game uses bs_char_save.
create or replace function public.bs_save(p_token uuid,p_data jsonb,p_links jsonb) returns json
language plpgsql security definer set search_path='' as $$
begin return json_build_object('error','請重新整理遊戲'); end $$;
revoke all on function public.bs_wallet_load(uuid,uuid),public.bs_wallet_status(uuid,uuid,uuid) from public;
grant execute on function public.bs_wallet_load(uuid,uuid),public.bs_wallet_status(uuid,uuid,uuid) to anon,authenticated;
do $test$
declare a uuid:=gen_random_uuid(); x uuid:=gen_random_uuid(); y uuid:=gen_random_uuid(); t uuid:=gen_random_uuid(); sx uuid; sy uuid; r json; d jsonb;
begin
 begin
  insert into public.bs_accounts(id,username,ukey,pass_hash,cash_points) values(a,'wallet-test-'||a,'wallet-test-'||a,'unusable',100);
  insert into public.bs_chars(id,account_id,slot,data) values(x,a,1,'{"cash":{"pts":40}}'),(y,a,2,'{"cash":{"pts":60}}');
  insert into public.bs_sessions(token,account_id) values(t,a);
  r:=public.bs_wallet_load(t,x); sx:=(r->>'wallet_session')::uuid;
  if (r->>'wallet_balance')::int<>100 then raise exception 'wallet load failed'; end if;
  r:=public.bs_wallet_load(t,y); sy:=(r->>'wallet_session')::uuid;
  d:=jsonb_build_object('cash',jsonb_build_object('walletSession',sx,'walletNet',-70,'walletSeq',1,'pts',30));
  r:=public.bs_char_save(t,x,d,null);
  if (r->>'wallet_balance')::int is distinct from 30 then raise exception 'wallet spend failed: %',r; end if;
  r:=public.bs_char_save(t,x,d,null);
  if (r->>'wallet_balance')::int is distinct from 30 then raise exception 'wallet retry failed: %',r; end if;
  d:=jsonb_build_object('cash',jsonb_build_object('walletSession',sy,'walletNet',-70,'walletSeq',1,'pts',30));
  r:=public.bs_char_save(t,y,d,null);
  if r->>'error' is distinct from 'wallet_conflict' then raise exception 'wallet overspend failed: %',r; end if;
  insert into public.bs_grants(char_id,pts,note) values(y,15,'test');
  r:=public.bs_wallet_status(t,x,sx);
  if (r->>'wallet_balance')::int is distinct from 45 or (r->>'pts')::int is distinct from 15 then raise exception 'grant failed: %',r; end if;
  r:=public.bs_wallet_status(t,y,sy);
  if (r->>'wallet_balance')::int is distinct from 45 or (r->>'pts')::int is distinct from 0 then raise exception 'grant repeat failed: %',r; end if;
  r:=public.bs_wallet_load(t,x);
  if (r->>'wallet_balance')::int is distinct from 45 then raise exception 'switch failed: %',r; end if;
  raise sqlstate 'ZX001';
 exception when sqlstate 'ZX001' then null;
 end;
end $test$;
commit;
