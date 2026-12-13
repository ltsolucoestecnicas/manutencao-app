import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getContexto, STATUS_ROTULO, type StatusEmpresa } from "@/lib/context";

export const metadata = { title: "Administração da plataforma" };

export default async function Admin() {
  const ctx = await getContexto();
  if (!ctx) redirect("/entrar?next=/admin");
  if (!ctx.admin) redirect("/ir");

  // O RLS devolve todas as empresas só para o administrador da plataforma.
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("id, trade_name, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const empresas = (data ?? []) as Array<{ id: string; trade_name: string; status: StatusEmpresa; created_at: string }>;

  return (
    <div className="stack">
      <h1 style={{ fontSize: "var(--fs-xl)", margin: 0 }}>Empresas cadastradas</h1>
      {error && <div role="alert" className="alert alert--error">Não foi possível carregar as empresas agora.</div>}
      {!error && empresas.length === 0 && (
        <div className="card"><p className="hint">Nenhuma empresa cadastrada ainda.</p></div>
      )}
      {empresas.map((e) => (
        <div key={e.id} className="card">
          <strong>{e.trade_name}</strong>
          <div className="hint">
            {STATUS_ROTULO[e.status]} — criada em {new Date(e.created_at).toLocaleDateString("pt-BR")}
          </div>
        </div>
      ))}
    </div>
  );
}
