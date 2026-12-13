import Link from "next/link";

export default function Home() {
  return (
    <div className="stack">
      <h1 style={{ fontSize: "var(--fs-2xl)", margin: 0 }}>
        Orçamento, ordem de serviço e agenda do seu negócio de manutenção em um só lugar
      </h1>
      <p className="hint" style={{ fontSize: "var(--fs-lg)" }}>
        Para ar-condicionado, elétrica, hidráulica e pequenos reparos: do primeiro contato do cliente
        até o recebimento.
      </p>
      <Link className="btn btn--primary" href="/entrar">Entrar ou criar conta</Link>
    </div>
  );
}
