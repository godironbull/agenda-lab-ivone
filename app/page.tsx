"use client";

import Agenda from "../components/Agenda";
import Cabecalho from "../components/Cabecalho";
import Rodape from "../components/Rodape";
import { supabase } from "../lib/supabase";
import { useAdmin } from "../lib/useAdmin";

export default function Pagina() {
  const { admin, sair } = useAdmin();

  return (
    <>
      <Cabecalho nome={admin?.nome} aoSair={sair} mostrarEntrar />
      <main>
        {supabase
          ? <Agenda admin={Boolean(admin)} />
          : <p className="aviso">Falta configurar o Supabase (veja o README).</p>}
      </main>
      <Rodape />
    </>
  );
}
