"use client";

import { useEffect, useState } from "react";
import { diaMes, hoje, inicioDaSemana, nomeDoDia, somarDias, TURNOS } from "../lib/agenda";
import { supabase } from "../lib/supabase";
import type { Perfil, Recurso, Reserva, Selecao } from "../lib/tipos";
import JanelaReserva from "./JanelaReserva";

export default function Agenda({ perfil }: { perfil: Perfil }) {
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
        supabase.from("reservas").select("*")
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

  const podeCancelar = (r: Reserva) => perfil.admin || r.usuario === perfil.id;

  async function cancelar(id: number, pergunta = "Cancelar esta reserva?") {
    if (!supabase || !confirm(pergunta)) return;
    const { error } = await supabase.from("reservas").delete().eq("id", id);
    if (error) alert("Não foi possível cancelar a reserva.");
    recarregar();
  }

  function item(r: Reserva, mostrarData: boolean) {
    const recurso = recursos.find((x) => x.id === r.recurso);
    if (!recurso) return null;
    const prefixo = mostrarData ? `${nomeDoDia(r.data)} ${diaMes(r.data)} · ${r.turno} · ` : "";
    const qtd = recurso.total > 1 ? ` (${r.quantidade})` : "";
    return (
      <li key={r.id}>
        <span>{`${prefixo}${r.aula}ª aula · ${recurso.nome}${qtd} · ${r.turma} · ${r.professor}`}</span>
        {podeCancelar(r) && (
          <button type="button" className="secundario" onClick={() => cancelar(r.id)}>Cancelar</button>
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
          <p className="legenda">Toque em um recurso para ver os horários e reservar.</p>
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
                  else if (resta <= 0) texto = doHorario(aberto, aula)[0].turma;
                  // O X cancela a reserva mais recente que este usuário pode cancelar.
                  const alvo = doHorario(aberto, aula).filter(podeCancelar).sort((x, y) => y.id - x.id)[0];
                  return (
                    <div key={aula} className="slot-aula">
                      <button type="button"
                        className={resta <= 0 ? "ocupado" : resta < aberto.total ? "parcial" : "livre"}
                        disabled={resta <= 0 || data < hoje()}
                        aria-label={`${aberto.nome}, ${aula}ª aula: ${texto}`}
                        onClick={() => setSelecao({ recurso: aberto, aula, livres: resta })}>
                        <span className="aula-nome">{aula}ª aula</span>
                        <span className="aula-status">{texto}</span>
                      </button>
                      {alvo && (
                        <button type="button" className="aula-cancelar"
                          aria-label={`Cancelar reserva de ${alvo.turma}`}
                          title={`Cancelar reserva (${alvo.turma} · ${alvo.professor})`}
                          onClick={() => cancelar(alvo.id, `Cancelar a reserva de ${alvo.turma} (${alvo.professor})?`)}>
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
          <ul>
            {!doDia.length && <li>Nenhuma reserva neste turno.</li>}
            {doDia.map((r) => item(r, false))}
          </ul>

          <h2>{`Agendamentos da semana (${diaMes(inicio)} a ${diaMes(sexta)})`}</h2>
          <ul>
            {!daSemana.length && <li>Nenhuma reserva nesta semana.</li>}
            {daSemana.map((r) => item(r, true))}
          </ul>
        </>
      )}

      {selecao && (
        <JanelaReserva selecao={selecao} data={data} turno={turno}
          aoFechar={() => setSelecao(null)} aoSalvar={recarregar} />
      )}
    </>
  );
}
