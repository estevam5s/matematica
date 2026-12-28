-- MathLearn. O servidor entra com o papel matematica_app, que só alcança as tabelas mt_*.
-- Pode rodar de novo sem perder dados.
begin;
do $$ begin if not exists (select 1 from pg_roles where rolname='matematica_app') then create role matematica_app nologin noinherit; end if; end $$;
grant matematica_app to authenticator;
grant usage on schema public to matematica_app;

create table if not exists mt_usuarios(
  id uuid primary key default gen_random_uuid(), nome text not null check (char_length(nome) between 2 and 60), email text not null unique, senha text not null, codigo text not null,
  nivel smallint not null default 1 check (nivel between 0 and 3), meta smallint not null default 10 check (meta between 5 and 100), papel text not null default 'aluno' check (papel in ('aluno','professor')),
  admin boolean not null default false, bloqueado boolean not null default false, aceite_em timestamptz not null default now(), aceite_versao text not null, criado_em timestamptz not null default now(), visto_em timestamptz not null default now());
create table if not exists mt_sessoes(hash text primary key, usuario_id uuid not null references mt_usuarios on delete cascade, aparelho text, criado_em timestamptz not null default now(), expira_em timestamptz not null);
create table if not exists mt_limites(chave text primary key, ate timestamptz not null, n int not null);
create table if not exists mt_respostas(id bigint generated always as identity primary key, usuario_id uuid not null references mt_usuarios on delete cascade, aula text not null, semente int not null, dada text not null check (char_length(dada)<=40), certa boolean not null, segundos int not null default 0 check (segundos between 0 and 3600), modo text not null check (modo in ('pratica','revisao','simulado')), criado_em timestamptz not null default now());
create table if not exists mt_lidas(usuario_id uuid references mt_usuarios on delete cascade, aula text not null, criado_em timestamptz not null default now(), primary key(usuario_id,aula));
create table if not exists mt_notas(usuario_id uuid references mt_usuarios on delete cascade, aula text not null, texto text not null check (char_length(texto) between 1 and 4000), mudado_em timestamptz not null default now(), primary key(usuario_id,aula));
create table if not exists mt_simulados(id uuid primary key default gen_random_uuid(), usuario_id uuid not null references mt_usuarios on delete cascade, nivel smallint not null, questoes jsonb not null, total int not null, certas int, segundos int, criado_em timestamptz not null default now(), fechado_em timestamptz);
create table if not exists mt_turmas(id uuid primary key default gen_random_uuid(), dono_id uuid not null references mt_usuarios on delete cascade, nome text not null check (char_length(nome) between 2 and 60), codigo text not null unique, criado_em timestamptz not null default now());
create table if not exists mt_turma_alunos(turma_id uuid references mt_turmas on delete cascade, usuario_id uuid references mt_usuarios on delete cascade, criado_em timestamptz not null default now(), primary key(turma_id,usuario_id));
create table if not exists mt_tarefas(id uuid primary key default gen_random_uuid(), turma_id uuid not null references mt_turmas on delete cascade, aula text not null, quantas smallint not null check (quantas between 1 and 50), prazo date not null, criado_em timestamptz not null default now());
create table if not exists mt_mensagens(id uuid primary key default gen_random_uuid(), nome text not null, email text not null, assunto text not null, texto text not null check (char_length(texto) between 10 and 3000), lida boolean not null default false, criado_em timestamptz not null default now());
create table if not exists mt_avisos(id uuid primary key default gen_random_uuid(), titulo text not null check (char_length(titulo) between 3 and 80), texto text not null check (char_length(texto) between 3 and 600), ativo boolean not null default true, criado_em timestamptz not null default now());
create table if not exists mt_registro(id bigint generated always as identity primary key, quem text not null, acao text not null, alvo text, criado_em timestamptz not null default now());
create index if not exists mt_i1 on mt_respostas(usuario_id,criado_em desc); create index if not exists mt_i2 on mt_respostas(usuario_id,aula,semente,id desc); create index if not exists mt_i3 on mt_respostas(criado_em);
create index if not exists mt_i4 on mt_turma_alunos(usuario_id); create index if not exists mt_i5 on mt_simulados(usuario_id,criado_em desc); create index if not exists mt_i6 on mt_sessoes(usuario_id); create index if not exists mt_i7 on mt_turmas(dono_id); create index if not exists mt_i8 on mt_tarefas(turma_id);

create or replace function mt_hoje() returns date language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
create or replace function mt_dia(t timestamptz) returns date language sql immutable as $$ select (t at time zone 'America/Sao_Paulo')::date $$;
create or replace function mt_limite(p_chave text, p_max int, p_seg int) returns boolean language plpgsql as $$
  declare r boolean; begin
  delete from mt_limites where ate<now(); delete from mt_sessoes where expira_em<now();
  insert into mt_limites as l values(p_chave, now()+make_interval(secs=>p_seg), 1) on conflict(chave) do update set n=l.n+1 returning l.n<=p_max into r;
  return r; end $$;
create or replace function mt_sessao(p_hash text) returns json language plpgsql as $$
  declare r json; begin
  update mt_usuarios u set visto_em=now() from mt_sessoes s where s.hash=p_hash and s.usuario_id=u.id and u.visto_em<now()-interval '10 minutes';
  select (to_jsonb(u)-'senha'-'codigo')::json into r from mt_sessoes s join mt_usuarios u on u.id=s.usuario_id where s.hash=p_hash and s.expira_em>now() and not u.bloqueado;
  return r; end $$;
create or replace function mt_erros(eu uuid) returns table(aula text, semente int, dada text, criado_em timestamptz) language sql stable as $$
  select aula,semente,dada,criado_em from (select distinct on (aula,semente) aula,semente,dada,certa,criado_em from mt_respostas where usuario_id=eu order by aula,semente,id desc) x where not certa order by criado_em desc limit 200 $$;
create or replace function mt_tarefas_de(eu uuid) returns json language sql stable as $$
  select coalesce(json_agg(json_build_object('id',t.id,'turma',g.nome,'aula',t.aula,'quantas',t.quantas,'prazo',t.prazo,
    'feitas',(select count(distinct semente) from mt_respostas r where r.usuario_id=eu and r.aula=t.aula and r.certa and r.criado_em>=t.criado_em and mt_dia(r.criado_em)<=t.prazo)) order by t.prazo),'[]')
  from mt_tarefas t join mt_turmas g on g.id=t.turma_id join mt_turma_alunos a on a.turma_id=g.id and a.usuario_id=eu where t.prazo>=mt_hoje()-14 $$;
create or replace function mt_painel(eu uuid) returns json language sql stable as $$
  select json_build_object('hoje',mt_hoje(),
   'dias',coalesce((select json_agg(x order by x.d) from (select mt_dia(criado_em) d, count(*)::int n, count(*) filter (where certa)::int c, sum(segundos)::int s from mt_respostas where usuario_id=eu and criado_em>now()-interval '400 days' group by 1) x),'[]'),
   'aulas',coalesce((select json_agg(x) from (select aula, count(*)::int n, count(*) filter (where certa)::int c, max(criado_em) em,
      (select count(*) from (select certa from mt_respostas r2 where r2.usuario_id=eu and r2.aula=r.aula order by id desc limit 10) z where z.certa)::int u10 from mt_respostas r where usuario_id=eu group by aula) x),'[]'),
   'pontos',(select count(distinct (aula,semente))*10 from mt_respostas where usuario_id=eu and certa),
   'lidas',coalesce((select json_agg(json_build_object('aula',aula,'em',criado_em) order by criado_em desc) from mt_lidas where usuario_id=eu),'[]'),
   'ultimas',coalesce((select json_agg(x) from (select id,aula,semente,dada,certa,segundos,modo,criado_em from mt_respostas where usuario_id=eu order by id desc limit 8) x),'[]'),
   'simulados',coalesce((select json_agg(x) from (select id,nivel,total,certas,segundos,criado_em from mt_simulados where usuario_id=eu and fechado_em is not null order by criado_em desc limit 30) x),'[]'),
   'erros',(select count(*) from mt_erros(eu)),
   'tarefas',mt_tarefas_de(eu),
   'avisos',coalesce((select json_agg(x) from (select id,titulo,texto,criado_em from mt_avisos where ativo order by criado_em desc limit 5) x),'[]')) $$;
create or replace function mt_historico(eu uuid, p_antes bigint default null, p_aula text default null, p_erradas boolean default false) returns json language sql stable as $$
  select coalesce(json_agg(x),'[]') from (select id,aula,semente,dada,certa,segundos,modo,criado_em from mt_respostas where usuario_id=eu and (p_antes is null or id<p_antes) and (p_aula is null or aula=p_aula) and (not p_erradas or not certa) order by id desc limit 40) x $$;
create or replace function mt_turmas_de(eu uuid) returns json language sql stable as $$
  select json_build_object(
   'minhas',coalesce((select json_agg(json_build_object('id',g.id,'nome',g.nome,'codigo',g.codigo,'criado_em',g.criado_em,'alunos',(select count(*) from mt_turma_alunos where turma_id=g.id),'tarefas',(select count(*) from mt_tarefas where turma_id=g.id and prazo>=mt_hoje())) order by g.criado_em desc) from mt_turmas g where g.dono_id=eu),'[]'),
   'participo',coalesce((select json_agg(json_build_object('id',g.id,'nome',g.nome,'professor',u.nome,'desde',a.criado_em) order by a.criado_em desc) from mt_turma_alunos a join mt_turmas g on g.id=a.turma_id join mt_usuarios u on u.id=g.dono_id where a.usuario_id=eu),'[]'),
   'tarefas',mt_tarefas_de(eu)) $$;
create or replace function mt_exporta(eu uuid) returns json language sql stable as $$
  select json_build_object('gerado_em',now(),'conta',(select to_jsonb(u)-'senha'-'codigo' from mt_usuarios u where id=eu),
   'respostas',coalesce((select json_agg(to_jsonb(r)-'usuario_id' order by r.id) from mt_respostas r where usuario_id=eu),'[]'),'lidas',coalesce((select json_agg(to_jsonb(r)-'usuario_id') from mt_lidas r where usuario_id=eu),'[]'),
   'anotacoes',coalesce((select json_agg(to_jsonb(r)-'usuario_id') from mt_notas r where usuario_id=eu),'[]'),'simulados',coalesce((select json_agg(to_jsonb(r)-'usuario_id') from mt_simulados r where usuario_id=eu),'[]'),
   'sessoes',coalesce((select json_agg(json_build_object('aparelho',aparelho,'criado_em',criado_em)) from mt_sessoes where usuario_id=eu),'[]'),'turmas',mt_turmas_de(eu)) $$;
create or replace function mt_turma(eu uuid, p_id uuid) returns json language sql stable as $$
  select json_build_object('id',g.id,'nome',g.nome,'codigo',g.codigo,
   'alunos',coalesce((select json_agg(json_build_object('id',u.id,'nome',u.nome,'visto_em',(select max(criado_em) from mt_respostas where usuario_id=u.id),'n',(select count(*) from mt_respostas where usuario_id=u.id and criado_em>now()-interval '30 days'),'c',(select count(*) from mt_respostas where usuario_id=u.id and certa and criado_em>now()-interval '30 days'),
     'tarefas',(select coalesce(json_object_agg(t.id,(select count(distinct semente) from mt_respostas r where r.usuario_id=u.id and r.aula=t.aula and r.certa and r.criado_em>=t.criado_em and mt_dia(r.criado_em)<=t.prazo)),'{}') from mt_tarefas t where t.turma_id=g.id)) order by u.nome) from mt_turma_alunos a join mt_usuarios u on u.id=a.usuario_id where a.turma_id=g.id),'[]'),
   'aulas',coalesce((select json_agg(x) from (select r.aula, count(*)::int n, count(*) filter (where r.certa)::int c from mt_respostas r join mt_turma_alunos a on a.usuario_id=r.usuario_id and a.turma_id=g.id where r.criado_em>now()-interval '30 days' group by 1 order by 2 desc) x),'[]'),
   'tarefas',coalesce((select json_agg(json_build_object('id',t.id,'aula',t.aula,'quantas',t.quantas,'prazo',t.prazo) order by t.prazo desc) from mt_tarefas t where t.turma_id=g.id),'[]'))
  from mt_turmas g where g.id=p_id and g.dono_id=eu $$;
create or replace function mt_admin() returns json language sql stable as $$
  select json_build_object('hoje',mt_hoje(),'pessoas',(select count(*) from mt_usuarios),'professores',(select count(*) from mt_usuarios where papel='professor'),'turmas',(select count(*) from mt_turmas),
   'ativos',(select count(distinct usuario_id) from mt_respostas where criado_em>now()-interval '7 days'),'respostas',(select count(*) from mt_respostas),'certas',(select count(*) from mt_respostas where certa),'mensagens',(select count(*) from mt_mensagens where not lida),
   'dias',coalesce((select json_agg(x order by x.d) from (select mt_dia(criado_em) d, count(*)::int n, count(*) filter (where certa)::int c, count(distinct usuario_id)::int p from mt_respostas where criado_em>now()-interval '90 days' group by 1) x),'[]'),
   'novos',coalesce((select json_agg(x order by x.d) from (select mt_dia(criado_em) d, count(*)::int n from mt_usuarios where criado_em>now()-interval '90 days' group by 1) x),'[]'),
   'niveis',(select json_agg(json_build_object('nivel',n,'n',(select count(*) from mt_usuarios where nivel=n))) from generate_series(0,3) n),
   'aulas',coalesce((select json_agg(x) from (select aula, count(*)::int n, count(*) filter (where certa)::int c, avg(segundos)::int s, count(distinct usuario_id)::int p from mt_respostas group by 1 order by 2 desc) x),'[]'),
   'registro',coalesce((select json_agg(x) from (select * from mt_registro order by id desc limit 60) x),'[]')) $$;
create or replace function mt_pessoas(p_busca text default null) returns json language sql stable as $$
  select coalesce(json_agg(x),'[]') from (select u.id,u.nome,u.email,u.nivel,u.papel,u.admin,u.bloqueado,u.criado_em,u.visto_em,(select count(*) from mt_respostas where usuario_id=u.id)::int n,(select count(*) from mt_respostas where usuario_id=u.id and certa)::int c
   from mt_usuarios u where p_busca is null or u.nome ilike '%'||p_busca||'%' or u.email ilike '%'||p_busca||'%' order by u.criado_em desc limit 200) x $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname='public' and tablename like 'mt\_%' loop
    execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to matematica_app',t); execute format('drop policy if exists do_mt on public.%I',t);
    execute format('create policy do_mt on public.%I for all to matematica_app using (true) with check (true)',t); end loop;
  for t in select sequencename from pg_sequences where schemaname='public' and sequencename like 'mt\_%' loop execute format('grant usage on sequence public.%I to matematica_app',t); execute format('revoke all on sequence public.%I from anon, authenticated',t); end loop;
  for t in select oid::regprocedure::text from pg_proc where pronamespace='public'::regnamespace and proname like 'mt\_%' loop execute format('revoke all on function %s from public, anon, authenticated',t); execute format('grant execute on function %s to matematica_app',t); end loop;
end $$;
commit;
notify pgrst, 'reload schema';
