"use client";

import { useEffect, useState } from "react";
import { hoje, TURNOS } from "../lib/agenda";
import { supabase } from "../lib/supabase";
import type { Perfil, Recurso, Reserva, Selecao } from "../lib/tipos";
import JanelaReserva from "./JanelaReserva";

export default function Agenda({ perfil, aoSair }: { perfil: Perfil; aoSair: () => void }) {
  const [data, setData] = useState(hoje);
  const [turno, setTurno] = useState(Object.keys(TURNOS)[0]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [carregado, setCarregado] = useState<{ chave: string; reservas: Reserva[] } | null>(null);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);
  const [selecao, setSelecao] = useState<Selecao | null>(null);

  const chave = `${data} ${turno}`;
  const recarregar = () => setVersao((v) => v + 1);

  useEffect(() => {
    window.addEventListener("focus", recarregar);
    return () => window.removeEventListener("focus", recarregar);
  }, []);

  useEffect(() => {
    let antigo = false;
    async function carregar() {
      if (!supabase) return;
      const [lista, doDia] = await Promise.all([
        supabase.from("recursos").select("*").order("ordem"),
        supabase.from("reservas").select("*").eq("data", data).eq("turno", turno).order("aula"),
      ]);
      if (antigo) return;
      if (lista.error || doDia.error) {
        // Não mostra a grade para não parecer que está tudo livre.
        setCarregado(null);
        setErro("Não foi possível carregar as reservas. Verifique a internet e recarregue a página.");
        return;
      }
      setErro("");
      setRecursos(lista.data as Recurso[]);
      setCarregado({ chave: `${data} ${turno}`, reservas: doDia.data as Reserva[] });
    }
    carregar();
    return () => { antigo = true; };
  }, [data, turno, versao]);

  const reservas = carregado?.chave === chave ? carregado.reservas : null;

  async function cancelar(id: number) {
    if (!supabase || !confirm("Cancelar esta reserva?")) return;
    const { error } = await supabase.from("reservas").delete().eq("id", id);
    if (error) alert("Não foi possível cancelar a reserva.");
    recarregar();
  }

  const aulas = Array.from({ length: TURNOS[turno] }, (_, i) => i + 1);

  return (
    <>
      <div className="usuario">
        <span>{perfil.nome}</span>
        <button type="button" className="secundario" onClick={aoSair}>Sair</button>
      </div>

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

      {erro && <p className="aviso" role="status">{erro}</p>}

      {reservas && (
        <>
          <p>Toque em um horário livre para reservar.</p>
          <div className="rolagem">
            <table>
              <thead>
                <tr>
                  <th>Horário</th>
                  {recursos.map((r) => <th key={r.id}>{r.nome}</th>)}
                </tr>
              </thead>
              <tbody>
                {aulas.map((aula) => (
                  <tr key={aula}>
                    <th>{aula}ª aula</th>
                    {recursos.map((recurso) => {
                      const doHorario = reservas.filter((r) => r.recurso === recurso.id && r.aula === aula);
                      const livres = recurso.total - doHorario.reduce((s, r) => s + r.quantidade, 0);
                      let texto = "Livre";
                      if (recurso.total > 1) texto = livres > 0 ? `${livres} livres` : "Esgotado";
                      else if (livres <= 0) texto = doHorario[0].turma;
                      return (
                        <td key={recurso.id}>
                          <button
                            className={livres <= 0 ? "ocupado" : livres < recurso.total ? "parcial" : "livre"}
                            disabled={livres <= 0 || data < hoje()}
                            aria-label={`${recurso.nome}, ${aula}ª aula: ${texto}`}
                            onClick={() => setSelecao({ recurso, aula, livres })}
                          >
                            {texto}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Reservas do dia</h2>
          <ul>
            {!reservas.length && <li>Nenhuma reserva neste turno.</li>}
            {reservas.map((r) => {
              const recurso = recursos.find((x) => x.id === r.recurso);
              if (!recurso) return null;
              const qtd = recurso.total > 1 ? ` (${r.quantidade})` : "";
              return (
                <li key={r.id}>
                  <span>{r.aula}ª aula · {recurso.nome}{qtd} · {r.turma} · {r.professor}</span>
                  {(perfil.admin || r.usuario === perfil.id) && (
                    <button className="secundario" onClick={() => cancelar(r.id)}>Cancelar</button>
                  )}
                </li>
              );
            })}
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
