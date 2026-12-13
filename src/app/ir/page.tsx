import { redirect } from "next/navigation";
import { getContexto } from "@/lib/context";

// Encaminha cada pessoa para a sua área.
export default async function Ir() {
  const ctx = await getContexto();
  if (!ctx) redirect("/entrar?next=/ir");
  if (ctx.admin) redirect("/admin");
  if (ctx.vinculos.length > 0) redirect("/app");
  redirect("/app/nova-empresa");
}
