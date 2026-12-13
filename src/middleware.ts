import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_URL, SUPABASE_KEY } from "@/lib/supabase/env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

// Áreas que exigem login. A segurança de verdade está no banco (RLS);
// aqui só evitamos mostrar telas a quem não pode ver.
const PROTEGIDAS = ["/app", "/admin"];
// Rotas do modelo antigo (marketplace): mandam para a área certa.
const LEGADAS = ["/cliente", "/profissional"];

const dentro = (path: string, base: string) => path === base || path.startsWith(base + "/");

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(list: CookieToSet[]) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const path = request.nextUrl.pathname;

  if (LEGADAS.some((a) => dentro(path, a))) {
    const url = request.nextUrl.clone();
    url.pathname = "/ir";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!PROTEGIDAS.some((a) => dentro(path, a))) return response;

  // getUser() valida o token no servidor do Supabase (mais seguro que getSession)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(url);
  }

  if (dentro(path, "/admin")) {
    const { data: admin } = await supabase
      .from("platform_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!admin) {
      const url = request.nextUrl.clone();
      url.pathname = "/ir";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|icons/|offline.html).*)"],
};
