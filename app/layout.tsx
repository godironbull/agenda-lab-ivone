import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agenda Lab",
  description: "Agendamento de laboratórios e equipamentos",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header>
          <div className="topo-marca">
            <img src="/logo-cic.jpg" alt="Logo do Colégio Estadual Profª Ivone Soares Castanharo" className="logo" />
            <div className="topo-texto">
              <span className="escola">Colégio Estadual Profª Ivone Soares Castanharo</span>
              <h1>Agenda Lab</h1>
              <p>Agendamento de laboratórios e equipamentos</p>
            </div>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
