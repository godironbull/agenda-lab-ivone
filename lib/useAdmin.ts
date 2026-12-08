"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { Perfil } from "./tipos";

export async function buscarAdmin(id: string): Promise<Perfil | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("perfis").select("*").eq("id", id).maybeSingle();
  const perfil = data as Perfil | null;
  return perfil?.ativo && perfil.admin ? perfil : null;
}

// Perfil do administrador conectado, ou null para visitantes.
export function useAdmin() {
  const [admin, setAdmin] = useState<Perfil | null>(null);

  useEffect(() => {
    supabase?.auth.getSession().then(async ({ data }) => {
      if (data.session) setAdmin(await buscarAdmin(data.session.user.id));
    });
  }, []);

  async function sair() {
    await supabase?.auth.signOut({ scope: "local" });
    setAdmin(null);
  }

  return { admin, sair };
}
