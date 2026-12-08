"use client";

import { useState, type ReactNode } from "react";

const VISIVEIS = 3;

// Mostra só os últimos itens, com um botão para abrir a lista inteira.
export default function Lista({ itens, vazio }: { itens: ReactNode[]; vazio: string }) {
  const [tudo, setTudo] = useState(false);

  return (
    <>
      <ul>
        {!itens.length && <li>{vazio}</li>}
        {tudo ? itens : itens.slice(-VISIVEIS)}
      </ul>
      {itens.length > VISIVEIS && (
        <button type="button" className="secundario ver-tudo" aria-expanded={tudo}
          onClick={() => setTudo(!tudo)}>
          {tudo ? "Mostrar menos" : `Mostrar tudo (${itens.length})`}
        </button>
      )}
    </>
  );
}
