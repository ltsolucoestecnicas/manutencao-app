import LoginForm from "./LoginForm";

export const metadata = { title: "Entrar" };

export default function Entrar({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <div style={{ maxWidth: "26rem", margin: "0 auto" }} className="stack">
      <h1 style={{ fontSize: "var(--fs-xl)", margin: 0 }}>Entrar ou criar conta</h1>
      <LoginForm googleEnabled={false} next={searchParams.next ?? ""} />
    </div>
  );
}
