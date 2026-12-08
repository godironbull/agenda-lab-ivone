import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// null quando as variáveis de ambiente ainda não foram configuradas.
export const supabase = url && chave ? createClient(url, chave) : null;
