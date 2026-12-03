import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type C = { name: string; value: string; options: CookieOptions };

// Menyegarkan sesi dan melindungi /akun dan /admin. Peran admin dicek ulang di halamannya (server).
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  if (!url || !key) return res;
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: C[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) { const u = req.nextUrl.clone(); u.pathname = "/masuk"; return NextResponse.redirect(u); }
  return res;
}

export const config = { matcher: ["/akun/:path*", "/admin/:path*"] };
