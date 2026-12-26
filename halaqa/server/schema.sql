-- Halaqa online copy. Everything in "data" and "wrapped" is encrypted on the teacher's device first.
create table public.halaqa_space (
  id uuid primary key, seq bigint not null default 0, rows_n int not null default 0,
  created_at timestamptz not null default now(), seen_at timestamptz not null default now());
create table public.halaqa_access (
  th text primary key, space uuid not null references public.halaqa_space(id) on delete cascade,
  role text not null check (role in ('teacher','helper','student')), ref text not null, wrapped text not null,
  data text, data_at timestamptz, created_at timestamptz not null default now(), unique (space, role, ref));
create table public.halaqa_rec (
  space uuid not null references public.halaqa_space(id) on delete cascade, id text not null,
  seq bigint not null, data text not null, primary key (space, id));
create index halaqa_rec_seq on public.halaqa_rec (space, seq);
create table public.halaqa_checkin (
  space uuid not null references public.halaqa_space(id) on delete cascade, ref text not null, day date not null,
  data text not null, at timestamptz not null default now(), primary key (space, ref, day));
alter table public.halaqa_space enable row level security;
alter table public.halaqa_access enable row level security;
alter table public.halaqa_rec enable row level security;
alter table public.halaqa_checkin enable row level security;
revoke all on public.halaqa_space, public.halaqa_access, public.halaqa_rec, public.halaqa_checkin from anon, authenticated;

create function public.halaqa_h(p text) returns text language sql immutable set search_path = '' as
$$ select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p,'UTF8')),'hex') $$;

create function public.halaqa_who(p_token text, p_roles text[]) returns public.halaqa_access
language plpgsql stable security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  select * into a from public.halaqa_access where th = public.halaqa_h(p_token) and role = any(p_roles);
  if not found then raise exception 'halaqa_denied'; end if;
  return a; end $$;

create function public.halaqa_create(p_space uuid, p_token text, p_wrapped text) returns void
language plpgsql security definer set search_path = '' as $$ begin
  if p_token is null or p_wrapped is null or length(p_token) < 32 or length(p_wrapped) > 2000 then raise exception 'halaqa_bad'; end if;
  if (select count(*) from public.halaqa_space where created_at > now() - interval '1 hour') >= 100 then raise exception 'halaqa_busy'; end if;
  insert into public.halaqa_space(id) values (p_space);
  insert into public.halaqa_access(th,space,role,ref,wrapped) values (public.halaqa_h(p_token),p_space,'teacher','owner',p_wrapped);
end $$;

create function public.halaqa_open(p_token text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  a := public.halaqa_who(p_token, array['teacher','helper','student']);
  if a.role = 'student' then return json_build_object('role',a.role,'ref',a.ref,'wrapped',a.wrapped,'data',a.data,'at',a.data_at); end if;
  return json_build_object('role',a.role,'ref',a.ref,'wrapped',a.wrapped,'space',a.space); end $$;

create function public.halaqa_pull(p_token text, p_since bigint) returns json
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; r json; begin
  a := public.halaqa_who(p_token, array['teacher','helper']);
  update public.halaqa_space set seen_at = now() where id = a.space and seen_at < now() - interval '1 hour';
  select coalesce(json_agg(json_build_array(x.id,x.seq,x.data) order by x.seq),'[]'::json) into r
    from (select id,seq,data from public.halaqa_rec where space=a.space and seq>coalesce(p_since,0) order by seq limit 500) x;
  return r; end $$;

-- p_rows: [[id, base_seq, data], ...]. If the stored row is newer than base_seq it is refused and listed in "no".
create function public.halaqa_push(p_token text, p_rows jsonb) returns json
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; s bigint; n int; r jsonb; cur bigint; ok jsonb := '[]'; no jsonb := '[]'; begin
  a := public.halaqa_who(p_token, array['teacher','helper']);
  if jsonb_array_length(p_rows) > 300 then raise exception 'halaqa_bad'; end if;
  select seq, rows_n into s, n from public.halaqa_space where id = a.space for update;
  for r in select value from jsonb_array_elements(p_rows) loop
    if r->>0 is null or r->>2 is null or length(r->>0) > 80 or length(r->>2) > 40000 then raise exception 'halaqa_bad'; end if;
    select seq into cur from public.halaqa_rec where space=a.space and id=r->>0;
    if found then
      if cur > (r->>1)::bigint then no := no || jsonb_build_array(r->>0); continue; end if;
    else
      n := n + 1; if n > 80000 then raise exception 'halaqa_full'; end if;
    end if;
    s := s + 1;
    insert into public.halaqa_rec(space,id,seq,data) values (a.space, r->>0, s, r->>2)
      on conflict (space,id) do update set seq=excluded.seq, data=excluded.data;
    ok := ok || jsonb_build_array(jsonb_build_array(r->>0, s));
  end loop;
  update public.halaqa_space set seq=s, rows_n=n, seen_at=now() where id=a.space;
  return json_build_object('ok',ok,'no',no); end $$;

create function public.halaqa_grant(p_token text, p_new text, p_role text, p_ref text, p_wrapped text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  if p_role is null or p_role not in ('helper','student') then raise exception 'halaqa_bad'; end if;
  a := public.halaqa_who(p_token, case when p_role='student' then array['teacher','helper'] else array['teacher'] end);
  if p_new is null or length(p_new) < 32 or length(p_wrapped) > 2000 or length(p_ref) > 80 then raise exception 'halaqa_bad'; end if;
  if (select count(*) from public.halaqa_access where space=a.space) >= 2000 then raise exception 'halaqa_full'; end if;
  insert into public.halaqa_access(th,space,role,ref,wrapped) values (public.halaqa_h(p_new),a.space,p_role,p_ref,p_wrapped)
    on conflict (space,role,ref) do update set th=excluded.th, wrapped=excluded.wrapped, data=null, data_at=null;
end $$;

create function public.halaqa_revoke(p_token text, p_role text, p_ref text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  if p_role is null or p_role not in ('helper','student') then raise exception 'halaqa_bad'; end if;
  a := public.halaqa_who(p_token, case when p_role='student' then array['teacher','helper'] else array['teacher'] end);
  delete from public.halaqa_access where space=a.space and role=p_role and ref=p_ref;
end $$;

create function public.halaqa_publish(p_token text, p_ref text, p_data text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  a := public.halaqa_who(p_token, array['teacher','helper']);
  if length(p_data) > 600000 then raise exception 'halaqa_bad'; end if;
  update public.halaqa_access set data=p_data, data_at=now() where space=a.space and role='student' and ref=p_ref;
  return found; end $$;

create function public.halaqa_arrive(p_token text, p_day date, p_data text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  a := public.halaqa_who(p_token, array['student']);
  if length(p_data) > 4000 or abs(p_day - current_date) > 1 then raise exception 'halaqa_bad'; end if;
  insert into public.halaqa_checkin(space,ref,day,data) values (a.space,a.ref,p_day,p_data)
    on conflict (space,ref,day) do update set data=excluded.data;
  delete from public.halaqa_checkin where space=a.space and day < current_date - 7;
end $$;

create function public.halaqa_arrivals(p_token text, p_day date) returns json
language plpgsql stable security definer set search_path = '' as $$
declare a public.halaqa_access; r json; begin
  a := public.halaqa_who(p_token, array['teacher','helper']);
  select coalesce(json_agg(json_build_array(ref,data,at) order by at),'[]'::json) into r
    from public.halaqa_checkin where space=a.space and day=p_day;
  return r; end $$;

create function public.halaqa_delete(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.halaqa_access; begin
  a := public.halaqa_who(p_token, array['teacher']);
  delete from public.halaqa_space where id=a.space; end $$;

revoke execute on function public.halaqa_h(text), public.halaqa_who(text,text[]) from public, anon, authenticated;
revoke execute on function public.halaqa_create(uuid,text,text), public.halaqa_open(text), public.halaqa_pull(text,bigint), public.halaqa_push(text,jsonb),
  public.halaqa_grant(text,text,text,text,text), public.halaqa_revoke(text,text,text), public.halaqa_publish(text,text,text),
  public.halaqa_arrive(text,date,text), public.halaqa_arrivals(text,date), public.halaqa_delete(text) from public;
grant execute on function public.halaqa_create(uuid,text,text), public.halaqa_open(text), public.halaqa_pull(text,bigint), public.halaqa_push(text,jsonb),
  public.halaqa_grant(text,text,text,text,text), public.halaqa_revoke(text,text,text), public.halaqa_publish(text,text,text),
  public.halaqa_arrive(text,date,text), public.halaqa_arrivals(text,date), public.halaqa_delete(text) to anon, authenticated;
