"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";

export default function Login({ aoEntrar }: { aoEntrar: (id: string) => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!supabase) return;
    setErro("");
    setEnviando(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) setErro("Não foi possível entrar. Confira o e-mail e a senha.");
    else await aoEntrar(data.user.id);
    setEnviando(false);
  }

  return (
    <form id="login" onSubmit={enviar}>
      <h2>Acesso do administrador</h2>
      <label>
        E-mail
        <input type="email" required autoComplete="username" value={email}
          onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Senha
        <input type="password" required autoComplete="current-password" value={senha}
          onChange={(e) => setSenha(e.target.value)} />
      </label>
      {erro && <p id="erro" role="alert">{erro}</p>}
      <button type="submit" disabled={enviando}>Entrar</button>
    </form>
  );
}
