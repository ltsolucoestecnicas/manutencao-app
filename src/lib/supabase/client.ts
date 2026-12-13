import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_KEY } from "./env";

// Só usa chaves públicas. A service_role nunca entra no navegador.
export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
}
