-- Cole este arquivo inteiro no SQL Editor do Supabase e clique em Run (uma única vez).

create table public.recursos (
  id text primary key,
  nome text not null,
  total int not null default 1 check (total > 0),
  ordem int not null
);

-- Ajuste os nomes e quantidades da escola aqui ou depois no Table Editor.
insert into public.recursos (id, nome, total, ordem) values
  ('lab1', 'Laboratório 1', 1, 1),
  ('lab2', 'Laboratório 2', 1, 2),
  ('lab3', 'Laboratório 3', 1, 3),
  ('notebooks', 'Notebooks', 30, 4),
  ('tablets', 'Tablets', 30, 5),
  ('video', 'Sala de vídeo', 1, 6);

-- Um perfil por usuário. Começa inativo: só acessa depois de liberado.
create table public.perfis (
  id uuid primary key references auth.users on delete cascade,
  nome text not null,
  ativo boolean not null default false,
  admin boolean not null default false
);

create table public.reservas (
  id bigint generated always as identity primary key,
  data date not null,
  turno text not null check (turno in ('Manhã', 'Tarde', 'Noite')),
  aula int not null check (aula between 1 and 10),
  recurso text not null references public.recursos,
  usuario uuid not null references public.perfis on delete cascade,
  professor text not null,
  turma text not null check (char_length(trim(turma)) between 1 and 30),
  quantidade int not null default 1 check (quantidade > 0)
);
create index on public.reservas (data, turno);

create function public.novo_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome) values (new.id, split_part(new.email, '@', 1));
  return new;
end $$;

create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.novo_perfil();

-- Perfis para usuários criados antes deste script.
insert into public.perfis (id, nome)
  select id, split_part(email, '@', 1) from auth.users;

create function public.esta_ativo() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = auth.uid() and ativo)
$$;

create function public.eh_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = auth.uid() and ativo and admin)
$$;

-- Impede conflito de horário, mesmo com duas pessoas reservando ao mesmo tempo.
create function public.validar_reserva() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  maximo int;
  usadas int;
begin
  new.usuario := auth.uid();
  select nome into new.professor from public.perfis where id = auth.uid() and ativo;
  if new.professor is null then
    raise exception 'Seu acesso ainda não foi liberado.';
  end if;
  if new.data < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'Não é possível reservar uma data passada.';
  end if;

  -- Trava o recurso até o fim da transação.
  select total into maximo from public.recursos where id = new.recurso for update;
  select coalesce(sum(quantidade), 0) into usadas from public.reservas
    where data = new.data and turno = new.turno and aula = new.aula and recurso = new.recurso;
  if usadas + new.quantidade > maximo then
    raise exception 'Não há disponibilidade para este horário.';
  end if;
  return new;
end $$;

create trigger antes_de_reservar before insert on public.reservas
  for each row execute function public.validar_reserva();

alter table public.recursos enable row level security;
alter table public.perfis enable row level security;
alter table public.reservas enable row level security;

revoke all on public.recursos, public.perfis, public.reservas from anon, authenticated;
grant select on public.recursos, public.perfis to authenticated;
grant select, insert, delete on public.reservas to authenticated;

create policy ver_recursos on public.recursos for select to authenticated
  using (public.esta_ativo());
create policy ver_proprio_perfil on public.perfis for select to authenticated
  using (id = auth.uid());
create policy ver_reservas on public.reservas for select to authenticated
  using (public.esta_ativo());
create policy criar_reserva on public.reservas for insert to authenticated
  with check (public.esta_ativo() and usuario = auth.uid());
create policy cancelar_reserva on public.reservas for delete to authenticated
  using (public.eh_admin() or (public.esta_ativo() and usuario = auth.uid()));
