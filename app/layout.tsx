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
          <h1>Agenda Lab</h1>
          <p>Agendamento de laboratórios e equipamentos</p>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
