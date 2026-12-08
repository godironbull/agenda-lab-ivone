"use client";

import { useEffect, useState } from "react";
import { diaMes, hoje, inicioDaSemana, nomeDoDia, somarDias, TURNOS, turmaOuProfessor } from "../lib/agenda";
import { supabase } from "../lib/supabase";
import type { Recurso, Reserva, Selecao } from "../lib/tipos";
import Lista from "./Lista";
import JanelaReserva from "./JanelaReserva";

// O visitante não pode ler a coluna "usuario", por isso as colunas são listadas.
const COLUNAS = "id,data,turno,aula,recurso,professor,turma,quantidade,serie";

export default function Agenda({ admin }: { admin: boolean }) {
  const [data, setData] = useState(hoje);
  const [turno, setTurno] = useState(Object.keys(TURNOS)[0]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [carregado, setCarregado] = useState<{ semana: string; reservas: Reserva[] } | null>(null);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);
  const [recursoAberto, setRecursoAberto] = useState<string | null>(null);
  const [selecao, setSelecao] = useState<Selecao | null>(null);

  const inicio = inicioDaSemana(data);
  const sexta = somarDias(inicio, 4);
  const recarregar = () => setVersao((v) => v + 1);

  useEffect(() => {
    window.addEventListener("focus", recarregar);
    return () => window.removeEventListener("focus", recarregar);
  }, []);

  useEffect(() => {
    let antigo = false;
    async function carregar() {
      if (!supabase) return;
      const [lista, daSemana] = await Promise.all([
        supabase.from("recursos").select("*").order("ordem"),
        supabase.from("reservas").select(COLUNAS)
          .gte("data", inicio).lte("data", somarDias(inicio, 6))
          .order("data").order("turno").order("aula"),
      ]);
      if (antigo) return;
      if (lista.error || daSemana.error) {
        // Não mostra a agenda para não parecer que está tudo livre.
        setCarregado(null);
        setErro("Não foi possível carregar as reservas. Verifique a internet e recarregue a página.");
        return;
      }
      setErro("");
      setRecursos(lista.data as Recurso[]);
      setCarregado({ semana: inicio, reservas: daSemana.data as Reserva[] });
    }
    carregar();
    return () => { antigo = true; };
  }, [inicio, versao]);

  const reservas = carregado?.semana === inicio ? carregado.reservas : null;
  const doDia = (reservas ?? []).filter((r) => r.data === data && r.turno === turno);
  const daSemana = (reservas ?? []).filter((r) => r.data <= sexta);
  const aulas = Array.from({ length: TURNOS[turno] }, (_, i) => i + 1);

  const doHorario = (recurso: Recurso, aula: number) =>
    doDia.filter((r) => r.recurso === recurso.id && r.aula === aula);
  const livres = (recurso: Recurso, aula: number) =>
    recurso.total - doHorario(recurso, aula).reduce((s, r) => s + r.quantidade, 0);

  const aberto = recursos.find((r) => r.id === recursoAberto);

  async function cancelar(id: number, pergunta = "Cancelar esta reserva?") {
    if (!supabase || !confirm(pergunta)) return;
    const { error } = await supabase.from("reservas").delete().eq("id", id);
    if (error) alert("Não foi possível cancelar a reserva.");
    recarregar();
  }

  // Cancela esta data e as próximas da mesma reserva fixa.
  async function cancelarFixa(r: Reserva) {
    if (!supabase || !r.serie) return;
    if (!confirm(`Cancelar a reserva fixa de ${turmaOuProfessor(r.turma, r.professor)} a partir de ${diaMes(r.data)}?`)) return;
    const { error } = await supabase.from("reservas").delete().eq("serie", r.serie).gte("data", r.data);
    if (error) alert("Não foi possível cancelar a reserva fixa.");
    recarregar();
  }

  // "turma · professor", ou só o professor quando não há turma.
  const quem = (r: Reserva) => {
    const turma = turmaOuProfessor(r.turma, r.professor);
    return turma === r.professor ? r.professor : `${turma} · ${r.professor}`;
  };

  function item(r: Reserva, mostrarData: boolean) {
    const recurso = recursos.find((x) => x.id === r.recurso);
    if (!recurso) return null;
    const prefixo = mostrarData ? `${nomeDoDia(r.data)} ${diaMes(r.data)} · ${r.turno} · ` : "";
    const qtd = recurso.total > 1 ? ` (${r.quantidade})` : "";
    return (
      <li key={r.id}>
        <span>{`${prefixo}${r.aula}ª aula · ${recurso.nome}${qtd} · ${quem(r)}${r.serie ? " · fixa" : ""}`}</span>
        {admin && (
          <div className="botoes">
            <button type="button" className="secundario" onClick={() => cancelar(r.id)}>Cancelar</button>
            {r.serie && (
              <button type="button" className="secundario" onClick={() => cancelarFixa(r)}>Cancelar fixa</button>
            )}
          </div>
        )}
      </li>
    );
  }

  return (
    <>
      <div className="filtros">
        <label>
          Data
          <input type="date" value={data} min={hoje()}
            onChange={(e) => setData(e.target.value || hoje())} />
        </label>
        <label>
          Turno
          <select value={turno} onChange={(e) => setTurno(e.target.value)}>
            {Object.keys(TURNOS).map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>

      <div className="grade-dias">
        {[0, 1, 2, 3, 4].map((i) => {
          const dia = somarDias(inicio, i);
          const quantas = (reservas ?? []).filter((r) => r.data === dia && r.turno === turno).length;
          return (
            <button key={dia} type="button" onClick={() => setData(dia)}
              className={`dia-btn${dia === data ? " ativo" : ""}${dia < hoje() ? " passado" : ""}`}>
              <span className="dia-nome">{nomeDoDia(dia)}</span>
              <span className="dia-data">{diaMes(dia)}</span>
              {quantas > 0 && <span className="dia-qtd">{quantas} res.</span>}
            </button>
          );
        })}
      </div>

      {erro && <p className="aviso" role="status">{erro}</p>}

      {reservas && (
        <>
          <p className="legenda">
            {admin ? "Toque em um recurso para ver os horários e reservar." : "Toque em um recurso para ver os horários."}
          </p>
          <div className="grade-recursos">
            {recursos.map((recurso) => {
              const disponiveis = aulas.filter((aula) => livres(recurso, aula) > 0).length;
              const tudoLivre = aulas.every((aula) => livres(recurso, aula) === recurso.total);
              return (
                <button key={recurso.id} type="button"
                  className={`card-recurso${recursoAberto === recurso.id ? " ativo" : ""}`}
                  onClick={() => setRecursoAberto(recursoAberto === recurso.id ? null : recurso.id)}>
                  <div className="card-topo">
                    <h3>{recurso.nome}</h3>
                    {recurso.total > 1 && <span className="badge-total">{recurso.total} unid.</span>}
                  </div>
                  <span className={`card-status ${disponiveis === 0 ? "ocupado" : tudoLivre ? "livre" : "parcial"}`}>
                    {disponiveis === 0 ? "Sem horários livres" : `${disponiveis}/${aulas.length} aulas disponíveis`}
                  </span>
                </button>
              );
            })}
          </div>

          {aberto && (
            <div className="painel-horarios">
              <div className="painel-topo">
                <h3>{`${aberto.nome} · ${nomeDoDia(data)} ${diaMes(data)} · ${turno}`}</h3>
                <button type="button" className="secundario" onClick={() => setRecursoAberto(null)}>Fechar</button>
              </div>
              <div className="grade-aulas">
                {aulas.map((aula) => {
                  const resta = livres(aberto, aula);
                  let texto = "Livre";
                  if (aberto.total > 1) texto = resta > 0 ? `${resta} livres` : "Esgotado";
                  else if (resta <= 0) {
                    const ocupa = doHorario(aberto, aula)[0];
                    texto = turmaOuProfessor(ocupa.turma, ocupa.professor);
                  }
                  // O X cancela a reserva mais recente deste horário.
                  const alvo = admin ? doHorario(aberto, aula).sort((x, y) => y.id - x.id)[0] : undefined;
                  return (
                    <div key={aula} className="slot-aula">
                      <button type="button"
                        className={`${resta <= 0 ? "ocupado" : resta < aberto.total ? "parcial" : "livre"}${admin ? "" : " consulta"}`}
                        disabled={!admin || resta <= 0 || data < hoje()}
                        aria-label={`${aberto.nome}, ${aula}ª aula: ${texto}`}
                        onClick={() => setSelecao({ recurso: aberto, aula, livres: resta })}>
                        <span className="aula-nome">{aula}ª aula</span>
                        <span className="aula-status">{texto}</span>
                      </button>
                      {alvo && (
                        <button type="button" className="aula-cancelar"
                          aria-label={`Cancelar reserva de ${turmaOuProfessor(alvo.turma, alvo.professor)}`}
                          title={`Cancelar reserva (${quem(alvo)})`}
                          onClick={() => cancelar(alvo.id, `Cancelar a reserva de ${quem(alvo)}?`)}>
                          ✕
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <h2>Reservas do dia</h2>
          <Lista itens={doDia.map((r) => item(r, false))} vazio="Nenhuma reserva neste turno." />

          <h2>{`Agendamentos da semana (${diaMes(inicio)} a ${diaMes(sexta)})`}</h2>
          <Lista itens={daSemana.map((r) => item(r, true))} vazio="Nenhuma reserva nesta semana." />
        </>
      )}

      {selecao && (
        <JanelaReserva selecao={selecao} data={data} turno={turno}
          aoFechar={() => setSelecao(null)} aoSalvar={recarregar} />
      )}
    </>
  );
}
