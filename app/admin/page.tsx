"use client";

import { useState } from "react";
import Login from "../../components/Login";
import { supabase } from "../../lib/supabase";
import { buscarAdmin, useAdmin } from "../../lib/useAdmin";

export default function PaginaAdmin() {
  const { admin, sair } = useAdmin();
  const [mensagem, setMensagem] = useState("");

  async function entrar(id: string) {
    if (await buscarAdmin(id)) {
      window.location.assign("/");
      return;
    }
    await supabase?.auth.signOut({ scope: "local" });
    setMensagem("Este usuário não é administrador.");
  }

  return (
    <main className="tela-admin">
      <section className="cartao-admin">
        <img src="/logo-cic.jpg" alt="Logo do Colégio Estadual Profª Ivone Soares Castanharo" />
        <p className="cartao-escola">Colégio Estadual Profª Ivone Soares Castanharo</p>
        <h1>Agenda Lab</h1>

        {mensagem && <p className="aviso" role="status">{mensagem}</p>}

        {admin ? (
          <>
            <p>Você está como <strong>{admin.nome}</strong>.</p>
            <button type="button" className="secundario" onClick={sair}>Sair</button>
          </>
        ) : (
          <Login aoEntrar={entrar} />
        )}

        <a href="/">{admin ? "Ir para a agenda" : "Voltar para a agenda"}</a>
      </section>
    </main>
  );
}
