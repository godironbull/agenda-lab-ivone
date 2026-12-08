-- Rode no SQL Editor do Supabase, uma única vez, depois do schema.sql.
-- Qualquer pessoa vê a agenda; só o administrador cria e cancela reservas.
begin;

alter table public.reservas add column serie uuid;  -- agrupa uma reserva fixa
create index on public.reservas (serie);
alter table public.reservas add constraint professor_valido
  check (char_length(trim(professor)) between 1 and 60);

-- Apagar um usuário não apaga mais as reservas que ele criou.
alter table public.reservas alter column usuario drop not null;
alter table public.reservas drop constraint reservas_usuario_fkey;
alter table public.reservas add constraint reservas_usuario_fkey
  foreign key (usuario) references public.perfis on delete set null;

create or replace function public.validar_reserva() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  maximo int;
  usadas int;
begin
  if not public.eh_admin() then
    raise exception 'Apenas o administrador pode fazer reservas.';
  end if;
  new.usuario := auth.uid();
  if coalesce(trim(new.professor), '') = '' then
    select nome into new.professor from public.perfis where id = auth.uid();
  end if;
  if new.data < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'Não é possível reservar uma data passada.';
  end if;

  -- Trava o recurso até o fim da transação.
  select total into maximo from public.recursos where id = new.recurso for update;
  select coalesce(sum(quantidade), 0) into usadas from public.reservas
    where data = new.data and turno = new.turno and aula = new.aula and recurso = new.recurso;
  if usadas + new.quantidade > maximo then
    raise exception 'Não há disponibilidade em %.', to_char(new.data, 'DD/MM/YYYY');
  end if;
  return new;
end $$;

drop policy ver_recursos on public.recursos;
drop policy ver_reservas on public.reservas;
drop policy criar_reserva on public.reservas;
drop policy cancelar_reserva on public.reservas;

create policy ver_recursos on public.recursos for select to anon, authenticated using (true);
create policy ver_reservas on public.reservas for select to anon, authenticated using (true);
create policy criar_reserva on public.reservas for insert to authenticated
  with check (public.eh_admin());
create policy cancelar_reserva on public.reservas for delete to authenticated
  using (public.eh_admin());

grant select on public.recursos to anon;
grant select (id, data, turno, aula, recurso, professor, turma, quantidade, serie)
  on public.reservas to anon;

commit;
