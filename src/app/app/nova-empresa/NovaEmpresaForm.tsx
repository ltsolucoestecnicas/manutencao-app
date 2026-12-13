"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const soDigitos = (v: string) => v.replace(/\D/g, "");

export default function NovaEmpresaForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Se a empresa foi criada mas o vínculo falhou, tentamos só o vínculo de novo.
  const [empresaId, setEmpresaId] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const nome = String(form.get("nome") ?? "").trim();
    const documento = soDigitos(String(form.get("documento") ?? ""));
    const whatsapp = soDigitos(String(form.get("whatsapp") ?? ""));

    if (nome.length < 2) return setError("Informe o nome da empresa (mínimo 2 letras).");
    if (documento && documento.length !== 11 && documento.length !== 14)
      return setError("CPF deve ter 11 números e CNPJ deve ter 14.");
    if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 13))
      return setError("Informe o WhatsApp com DDD, por exemplo 11 91234-5678.");

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return setError("Sua sessão expirou. Entre novamente.");

      let id = empresaId;
      if (!id) {
        const { data, error: errEmpresa } = await supabase
          .from("tenants")
          .insert({
            trade_name: nome,
            document: documento || null,
            whatsapp: whatsapp || null,
            created_by: user.id,
          })
          .select("id")
          .single();
        if (errEmpresa || !data) {
          setError(
            errEmpresa?.code === "23505"
              ? "Já existe uma empresa cadastrada com este CPF/CNPJ."
              : "Não foi possível cadastrar a empresa. Tente novamente."
          );
          return;
        }
        id = data.id as string;
        setEmpresaId(id);
      }

      const { error: errVinculo } = await supabase
        .from("tenant_members")
        .insert({ tenant_id: id, user_id: user.id, role: "owner" });
      if (errVinculo) {
        setError("A empresa foi criada, mas não conseguimos finalizar o acesso. Toque em Cadastrar empresa para tentar de novo.");
        return;
      }

      // Registro de atividade (não bloqueia o cadastro se falhar)
      await supabase.from("audit_log").insert({
        tenant_id: id,
        actor_id: user.id,
        action: "tenant.created",
        entity: "tenant",
        entity_id: id,
      });

      router.refresh();
      router.push("/app");
    } catch {
      setError("Sem conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card stack" noValidate>
      <div className="field">
        <label htmlFor="nome">Nome da empresa ou do profissional</label>
        <input id="nome" name="nome" className="input" autoComplete="organization" required />
      </div>
      <div className="field">
        <label htmlFor="documento">CPF ou CNPJ (opcional)</label>
        <input id="documento" name="documento" className="input" inputMode="numeric" />
      </div>
      <div className="field">
        <label htmlFor="whatsapp">WhatsApp (opcional)</label>
        <input id="whatsapp" name="whatsapp" className="input" type="tel" inputMode="tel" autoComplete="tel" />
      </div>

      {error && <div role="alert" className="alert alert--error">{error}</div>}

      <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
        {loading ? "Aguarde..." : "Cadastrar empresa"}
      </button>
    </form>
  );
}
