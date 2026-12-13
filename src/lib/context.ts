import { createClient } from "@/lib/supabase/server";

export type Papel = "owner" | "attendant" | "technician";
export type StatusEmpresa = "trial" | "active" | "suspended";

export type Vinculo = {
  papel: Papel;
  empresa: { id: string; trade_name: string; status: StatusEmpresa };
};

export type Contexto = {
  userId: string;
  email: string | null;
  admin: boolean;
  vinculos: Vinculo[];
};

export const PAPEL_ROTULO: Record<Papel, string> = {
  owner: "Proprietário",
  attendant: "Atendente",
  technician: "Técnico",
};

export const STATUS_ROTULO: Record<StatusEmpresa, string> = {
  trial: "Período de teste",
  active: "Ativa",
  suspended: "Suspensa",
};

// Quem está logado, se é administrador da plataforma e a quais empresas pertence.
// Tudo vem do banco com a sessão da pessoa, então o RLS já filtra o que ela pode ver.
export async function getContexto(): Promise<Contexto | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [adminRes, membrosRes] = await Promise.all([
    supabase.from("platform_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("tenant_members")
      .select("role, tenants(id, trade_name, status)")
      .eq("user_id", user.id)
      .eq("active", true)
      .order("created_at", { ascending: true }),
  ]);

  const vinculos: Vinculo[] = [];
  for (const m of (membrosRes.data ?? []) as unknown as Array<{
    role: Papel;
    tenants: Vinculo["empresa"] | Vinculo["empresa"][] | null;
  }>) {
    const empresa = Array.isArray(m.tenants) ? m.tenants[0] : m.tenants;
    if (empresa) vinculos.push({ papel: m.role, empresa });
  }

  return { userId: user.id, email: user.email ?? null, admin: Boolean(adminRes.data), vinculos };
}
