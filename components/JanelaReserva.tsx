"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { somarDias } from "../lib/agenda";
import { supabase } from "../lib/supabase";
import type { Selecao } from "../lib/tipos";

type Props = {
  selecao: Selecao;
  data: string;
  turno: string;
  aoFechar: () => void;
  aoSalvar: () => void;
};

export default function JanelaReserva({ selecao, data, turno, aoFechar, aoSalvar }: Props) {
  const janela = useRef<HTMLDialogElement>(null);
  const fimDoAno = `${data.slice(0, 4)}-12-31`;
  const [professor, setProfessor] = useState("");
  const [turma, setTurma] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [fixa, setFixa] = useState(false);
  const [ate, setAte] = useState(fimDoAno);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { recurso, aula, livres } = selecao;
  const porQuantidade = recurso.total > 1;

  useEffect(() => {
    if (!janela.current?.open) janela.current?.showModal();
  }, []);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!supabase) return;
    if (!professor.trim() || !turma.trim()) {
      setErro("Preencha o professor e a turma.");
      return;
    }

    // Reserva fixa: o mesmo dia da semana até a data final.
    const datas = [data];
    if (fixa) {
      for (let d = somarDias(data, 7); d <= ate; d = somarDias(d, 7)) datas.push(d);
    }
    const serie = fixa ? crypto.randomUUID() : null;

    setEnviando(true);
    // Tudo em um só envio: se uma data tiver conflito, nenhuma é gravada.
    const { error } = await supabase.from("reservas").insert(datas.map((dia) => ({
      data: dia, turno, aula, recurso: recurso.id, serie,
      professor: professor.trim(), turma: turma.trim(),
      quantidade: porQuantidade ? Number(quantidade) : 1,
    })));
    setEnviando(false);
    aoSalvar();
    if (error) setErro(error.code === "P0001" ? error.message : "Não foi possível reservar.");
    else aoFechar();
  }

  return (
    <dialog ref={janela} onClose={aoFechar}>
      <form onSubmit={enviar}>
        <h2>Nova reserva</h2>
        <p>{recurso.nome} · {data.split("-").reverse().join("/")} · {turno}, {aula}ª aula</p>
        <label>
          Professor(a)
          <input required maxLength={60} value={professor}
            onChange={(e) => setProfessor(e.target.value)} />
        </label>
        <label>
          Turma
          <input required maxLength={30} placeholder="Ex.: 7º B" value={turma}
            onChange={(e) => setTurma(e.target.value)} />
        </label>
        {porQuantidade && (
          <label>
            Quantidade
            <input type="number" required min={1} max={livres} value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)} />
          </label>
        )}
        <label className="marcar">
          <input type="checkbox" checked={fixa} onChange={(e) => setFixa(e.target.checked)} />
          Reserva fixa (toda semana)
        </label>
        {fixa && (
          <label>
            Repetir até
            <input type="date" required min={data} max={fimDoAno} value={ate}
              onChange={(e) => setAte(e.target.value)} />
          </label>
        )}
        {erro && <p id="erro" role="alert">{erro}</p>}
        <div className="botoes">
          <button type="button" className="secundario" onClick={aoFechar}>Voltar</button>
          <button type="submit" disabled={enviando}>Reservar</button>
        </div>
      </form>
    </dialog>
  );
}
