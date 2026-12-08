"use client";

import { useEffect, useState } from "react";
import Agenda from "../components/Agenda";
import Cabecalho from "../components/Cabecalho";
import Login from "../components/Login";
import { supabase } from "../lib/supabase";
import type { Perfil } from "../lib/tipos";

export default function Pagina() {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState("");

  async function entrar(id: string) {
    if (!supabase) return;
    const { data, error } = await supabase.from("perfis").select("*").eq("id", id).maybeSingle();
    const meu = data as Perfil | null;
    if (error || !meu?.ativo) {
      setMensagem(error
        ? "Erro ao conectar ao banco de dados."
        : "Seu acesso ainda não foi liberado. Fale com o administrador.");
      await supabase.auth.signOut({ scope: "local" });
      return;
    }
    setMensagem("");
    setPerfil(meu);
  }

  async function sair() {
    await supabase?.auth.signOut({ scope: "local" });
    setPerfil(null);
  }

  useEffect(() => {
    if (!supabase) {
      setMensagem("Falta configurar o Supabase: defina as variáveis de ambiente (veja o README).");
      setCarregando(false);
      return;
    }
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) await entrar(data.session.user.id);
      setCarregando(false);
    });
  }, []);

  return (
    <>
      <Cabecalho nome={perfil?.nome} aoSair={sair} />
      <main>
        {carregando && <p>Carregando...</p>}
        {!carregando && mensagem && <p className="aviso" role="status">{mensagem}</p>}
        {!carregando && supabase && (perfil
          ? <Agenda perfil={perfil} />
          : <Login aoEntrar={entrar} />)}
      </main>
    </>
  );
}
