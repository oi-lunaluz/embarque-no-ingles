-- Embarque no inglês: contas por convite, estudo individual ou em dupla.
-- Pode rodar mais de uma vez: nada do que já foi salvo é apagado.

-- Quem estuda. "grupo" é o espaço de estudo: cada pessoa começa com um só dela, e a dupla divide o mesmo.
create table if not exists public.pessoas (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null check (length(btrim(nome)) between 1 and 24),
  cor text not null default 'lilas' check (cor in ('lilas', 'verde')),
  avatar text check (avatar is null or (avatar ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' and length(avatar) <= 4000)),
  temas text[] not null default '{}' check (cardinality(temas) <= 10),
  grupo uuid not null default gen_random_uuid(),
  dona boolean not null default false,
  criada_em timestamptz not null default now(),
  vista_em timestamptz
);
create index if not exists pessoas_grupo on public.pessoas (grupo);
alter table public.pessoas enable row level security;

-- Tudo o que o curso salva. "dono" é a pessoa (progresso, palavras, cartas) ou o grupo (plano da semana, vídeos e ideias).
create table if not exists public.itens (
  dono uuid not null,
  id text not null check (id ~ '^[a-z][A-Za-z0-9_.-]*$' and length(id) <= 80),
  dados jsonb not null check (jsonb_typeof(dados) = 'object' and length(dados::text) <= 4000),
  mudou_em timestamptz not null default now(),
  primary key (dono, id)
);
alter table public.itens enable row level security;

-- Convites: guarda só o hash do código
create table if not exists public.convites (
  hash text primary key,
  tipo text not null check (tipo in ('conta', 'dupla', 'senha')),
  criado_por uuid references public.pessoas(id) on delete cascade,
  pessoa uuid,                 -- senha: de quem é; conta: progresso já guardado esperando por ela
  perfil jsonb,                -- conta: nome, cor, avatar, temas, grupo e dona já definidos
  maximo integer not null default 1 check (maximo between 1 and 50),
  usos integer not null default 0,
  vale_ate timestamptz not null default now() + interval '30 days',
  criado_em timestamptz not null default now()
);
alter table public.convites enable row level security;

create or replace function public.meu_grupo() returns uuid
language sql stable security definer set search_path = ''
as $$ select grupo from public.pessoas where id = (select auth.uid()) $$;

create or replace function public.minha_dupla() returns uuid
language sql stable security definer set search_path = ''
as $$ select o.id from public.pessoas eu join public.pessoas o on o.grupo = eu.grupo and o.id <> eu.id where eu.id = (select auth.uid()) limit 1 $$;

create or replace function public.sou_dona() returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce((select dona from public.pessoas where id = (select auth.uid())), false) $$;

-- Regras: cada pessoa vê o que é dela, da dupla e do grupo; muda só o que é dela e do grupo
revoke all on public.pessoas, public.itens, public.convites from anon, authenticated;
grant select on public.pessoas to authenticated;
grant update (nome, cor, temas) on public.pessoas to authenticated;
grant select, insert, update, delete on public.itens to authenticated;

drop policy if exists "ver eu e a dupla" on public.pessoas;
create policy "ver eu e a dupla" on public.pessoas for select to authenticated
  using (id = (select auth.uid()) or grupo = (select public.meu_grupo()));
drop policy if exists "mudar o meu perfil" on public.pessoas;
create policy "mudar o meu perfil" on public.pessoas for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "ver" on public.itens;
create policy "ver" on public.itens for select to authenticated
  using ((select public.meu_grupo()) is not null and dono in ((select auth.uid()), (select public.meu_grupo()), (select public.minha_dupla())));
drop policy if exists "criar" on public.itens;
create policy "criar" on public.itens for insert to authenticated
  with check ((select public.meu_grupo()) is not null and dono in ((select auth.uid()), (select public.meu_grupo())));
drop policy if exists "mudar" on public.itens;
create policy "mudar" on public.itens for update to authenticated
  using ((select public.meu_grupo()) is not null and dono in ((select auth.uid()), (select public.meu_grupo())))
  with check ((select public.meu_grupo()) is not null and dono in ((select auth.uid()), (select public.meu_grupo())));
drop policy if exists "apagar" on public.itens;
create policy "apagar" on public.itens for delete to authenticated
  using ((select public.meu_grupo()) is not null and dono in ((select auth.uid()), (select public.meu_grupo())));

-- Limite por pessoa, para ninguém lotar o banco
create or replace function public.limitar_itens() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.itens where dono = new.dono) >= 5000 then raise exception 'limite de itens'; end if;
  return new;
end $$;
drop trigger if exists limitar on public.itens;
create trigger limitar before insert on public.itens for each row execute function public.limitar_itens();

create or replace function public.meu_perfil() returns json
language plpgsql security definer set search_path = '' as $$
declare eu public.pessoas; par public.pessoas;
begin
  update public.pessoas set vista_em = now() where id = auth.uid() and (vista_em is null or vista_em < now() - interval '1 hour');
  select * into eu from public.pessoas where id = auth.uid();
  if eu.id is null then return null; end if;
  select * into par from public.pessoas where id = public.minha_dupla();
  return json_build_object('grupo', eu.grupo, 'dona', eu.dona,
    'eu', json_build_object('id', eu.id, 'nome', eu.nome, 'cor', eu.cor, 'avatar', eu.avatar, 'temas', eu.temas),
    'par', case when par.id is null then null else json_build_object('id', par.id, 'nome', par.nome, 'cor', par.cor, 'avatar', par.avatar) end);
end $$;

create or replace function public.novo_codigo() returns text
language sql volatile set search_path = ''
as $$ select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(b, i) % 32, 1), '') from (select extensions.gen_random_bytes(12) as b) x, generate_series(0, 11) i $$;

create or replace function public.criar_convite(p_tipo text, p_maximo integer default 1, p_pessoa uuid default null) returns text
language plpgsql security definer set search_path = '' as $$
declare c text := public.novo_codigo(); quem uuid := auth.uid();
begin
  if public.meu_grupo() is null then raise exception 'sem acesso' using errcode = '42501'; end if;
  if p_tipo = 'dupla' then
    if public.minha_dupla() is not null then raise exception 'ja tem dupla'; end if;
    delete from public.convites where criado_por = quem and tipo = 'dupla';
    insert into public.convites (hash, tipo, criado_por, vale_ate) values (encode(sha256(convert_to(c, 'UTF8')), 'hex'), 'dupla', quem, now() + interval '7 days');
  elsif p_tipo in ('conta', 'senha') and public.sou_dona() then
    if p_tipo = 'senha' and not exists (select 1 from public.pessoas where id = p_pessoa) then raise exception 'pessoa'; end if;
    insert into public.convites (hash, tipo, criado_por, pessoa, maximo, vale_ate)
      values (encode(sha256(convert_to(c, 'UTF8')), 'hex'), p_tipo, quem, case when p_tipo = 'senha' then p_pessoa end,
              case when p_tipo = 'conta' then greatest(1, least(50, p_maximo)) else 1 end, now() + case when p_tipo = 'senha' then interval '3 days' else interval '30 days' end);
  else raise exception 'sem acesso' using errcode = '42501';
  end if;
  return c;
end $$;

-- Quem aceita entra no grupo de quem convidou. O progresso de cada pessoa continua dela.
create or replace function public.entrar_dupla(p_codigo text) returns text
language plpgsql security definer set search_path = '' as $$
declare v public.convites; anfitria public.pessoas; eu public.pessoas;
begin
  select * into v from public.convites where hash = encode(sha256(convert_to(upper(btrim(p_codigo)), 'UTF8')), 'hex') and tipo = 'dupla' and usos < maximo and vale_ate > now() for update;
  if v.hash is null then raise exception 'convite'; end if;
  select * into anfitria from public.pessoas where id = v.criado_por for update;
  select * into eu from public.pessoas where id = auth.uid() for update;
  if eu.id is null then raise exception 'sem acesso' using errcode = '42501'; end if;
  if eu.id = anfitria.id then raise exception 'mesma'; end if;
  if exists (select 1 from public.pessoas where grupo in (eu.grupo, anfitria.grupo) and id not in (eu.id, anfitria.id)) or eu.grupo = anfitria.grupo then raise exception 'ja tem dupla'; end if;
  insert into public.itens (dono, id, dados) select anfitria.grupo, id, dados from public.itens where dono = eu.grupo and id ~ '^(video|ideia)-' on conflict do nothing;
  delete from public.itens where dono = eu.grupo;
  update public.pessoas set grupo = anfitria.grupo where id = eu.id;
  delete from public.convites where tipo = 'dupla' and criado_por in (eu.id, anfitria.id);
  return anfitria.nome;
end $$;

-- Cada pessoa sai com uma cópia do plano, dos vídeos e das ideias
create or replace function public.sair_dupla() returns void
language plpgsql security definer set search_path = '' as $$
declare antigo uuid := public.meu_grupo(); novo uuid := gen_random_uuid();
begin
  if public.minha_dupla() is null then return; end if;
  insert into public.itens (dono, id, dados) select novo, id, dados from public.itens where dono = antigo;
  update public.pessoas set grupo = novo where id = auth.uid();
end $$;

create or replace function public.colegas() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.sou_dona() then raise exception 'sem acesso' using errcode = '42501'; end if;
  return (select coalesce(json_agg(json_build_object('id', p.id, 'nome', p.nome, 'email', u.email, 'criada', p.criada_em, 'vista', p.vista_em, 'eu', p.id = auth.uid()) order by p.criada_em), '[]') from public.pessoas p join auth.users u on u.id = p.id);
end $$;

create or replace function public.remover_colega(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if not public.sou_dona() or p_id = auth.uid() then raise exception 'sem acesso' using errcode = '42501'; end if;
  select grupo into g from public.pessoas where id = p_id; if g is null then return; end if;
  delete from auth.users where id = p_id;                      -- a linha em pessoas sai junto
  delete from public.itens where dono = p_id;
  if not exists (select 1 from public.pessoas where grupo = g) then delete from public.itens where dono = g; end if;
end $$;

-- Só a função "conta" usa estas três
create or replace function public.usar_convite(p_hash text, p_tipo text) returns json
language sql security definer set search_path = '' as $$
  update public.convites set usos = usos + 1 where hash = p_hash and tipo = p_tipo and usos < maximo and vale_ate > now()
  returning json_build_object('pessoa', pessoa, 'perfil', perfil) $$;
create or replace function public.devolver_convite(p_hash text) returns void
language sql security definer set search_path = '' as $$ update public.convites set usos = greatest(0, usos - 1) where hash = p_hash $$;
create or replace function public.abrir_conta(p_id uuid, p_nome text, p_reserva uuid, p_perfil jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.pessoas (id, nome, cor, avatar, temas, grupo, dona) values (p_id, btrim(p_nome), coalesce(p_perfil ->> 'cor', 'lilas'), p_perfil ->> 'avatar',
    coalesce((select array_agg(t) from jsonb_array_elements_text(p_perfil -> 'temas') t), '{}'), coalesce((p_perfil ->> 'grupo')::uuid, gen_random_uuid()), coalesce((p_perfil ->> 'dona')::boolean, false));
  if p_reserva is not null then update public.itens set dono = p_id where dono = p_reserva; end if;
end $$;

revoke all on function public.meu_grupo(), public.minha_dupla(), public.sou_dona(), public.meu_perfil(), public.novo_codigo(), public.criar_convite(text, integer, uuid), public.entrar_dupla(text), public.sair_dupla(), public.colegas(), public.remover_colega(uuid), public.usar_convite(text, text), public.devolver_convite(text), public.abrir_conta(uuid, text, uuid, jsonb), public.limitar_itens() from public, anon, authenticated;
grant execute on function public.meu_grupo(), public.minha_dupla(), public.sou_dona(), public.meu_perfil(), public.criar_convite(text, integer, uuid), public.entrar_dupla(text), public.sair_dupla(), public.colegas(), public.remover_colega(uuid) to authenticated;
grant execute on function public.usar_convite(text, text), public.devolver_convite(text), public.abrir_conta(uuid, text, uuid, jsonb) to service_role;

-- Atualização ao vivo entre os aparelhos
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'itens') then alter publication supabase_realtime add table public.itens; end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pessoas') then alter publication supabase_realtime add table public.pessoas; end if;
end $$;
