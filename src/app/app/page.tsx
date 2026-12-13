import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getContexto, PAPEL_ROTULO, STATUS_ROTULO } from "@/lib/context";

export const metadata = { title: "Minha empresa" };

export default async function Painel() {
  const ctx = await getContexto();
  if (!ctx) redirect("/entrar?next=/app");
  if (ctx.vinculos.length === 0) redirect("/app/nova-empresa");

  const { papel, empresa } = ctx.vinculos[0];
  const supabase = createClient();
  const { count } = await supabase
    .from("tenant_members")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", empresa.id)
    .eq("active", true);

  return (
    <div className="stack">
      <h1 style={{ fontSize: "var(--fs-xl)", margin: 0 }}>{empresa.trade_name}</h1>

      {empresa.status === "suspended" && (
        <div role="alert" className="alert alert--error">
          Esta conta está suspensa. Entre em contato com o suporte para reativar.
        </div>
      )}

      <div className="card stack">
        <div><strong>Seu papel:</strong> {PAPEL_ROTULO[papel]}</div>
        <div><strong>Situação da conta:</strong> {STATUS_ROTULO[empresa.status]}</div>
        <div><strong>Pessoas na equipe:</strong> {count ?? 0}</div>
      </div>

      <div className="card">
        <strong>Em construção.</strong>
        <p className="hint">
          Clientes, serviços, orçamentos, ordens de serviço e agenda serão liberados nas próximas etapas.
        </p>
      </div>
    </div>
  );
}
