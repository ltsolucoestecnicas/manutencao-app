import { redirect } from "next/navigation";
import { getContexto } from "@/lib/context";
import NovaEmpresaForm from "./NovaEmpresaForm";

export const metadata = { title: "Cadastrar empresa" };

export default async function NovaEmpresa() {
  const ctx = await getContexto();
  if (!ctx) redirect("/entrar?next=/app/nova-empresa");
  if (ctx.vinculos.length > 0) redirect("/app");

  return (
    <div style={{ maxWidth: "26rem", margin: "0 auto" }} className="stack">
      <h1 style={{ fontSize: "var(--fs-xl)", margin: 0 }}>Cadastre sua empresa</h1>
      <p className="hint">Leva menos de um minuto. Você pode completar o restante depois.</p>
      <NovaEmpresaForm />
    </div>
  );
}
