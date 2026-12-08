"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
  const [turma, setTurma] = useState("");
  const [quantidade, setQuantidade] = useState("");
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
    if (!turma.trim()) {
      setErro("Preencha a turma.");
      return;
    }
    setEnviando(true);
    // O banco preenche o professor e confere a disponibilidade.
    const { error } = await supabase.from("reservas").insert({
      data, turno, aula, recurso: recurso.id, turma: turma.trim(),
      quantidade: porQuantidade ? Number(quantidade) : 1,
    });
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
        {erro && <p id="erro" role="alert">{erro}</p>}
        <div className="botoes">
          <button type="button" className="secundario" onClick={aoFechar}>Voltar</button>
          <button type="submit" disabled={enviando}>Reservar</button>
        </div>
      </form>
    </dialog>
  );
}
