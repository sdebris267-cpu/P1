import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import type { Database } from '@/types/database'

type CookieItem = { name: string; value: string; options?: CookieOptions }

const PUBLIC_PATHS = ['/login', '/register']

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

function homePathFor(role: string | null): string | null {
  if (role === 'teacher' || role === 'admin') return '/teacher/dashboard'
  if (role === 'parent') return '/parent/timeline'
  return null
}

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list: CookieItem[]) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value))
          res = NextResponse.next({ request: req })
          list.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { pathname } = req.nextUrl
  const publicPath = isPublicPath(pathname)

  if (!user) {
    if (publicPath) return res
    return redirectWithCookies(req, res, '/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const role = (profile?.role as string | undefined) ?? null
  const home = homePathFor(role)

  if (publicPath) {
    return home ? redirectWithCookies(req, res, home) : res
  }
  if (pathname === '/') {
    return redirectWithCookies(req, res, home ?? '/login')
  }
  if (pathname.startsWith('/teacher') && role !== 'teacher' && role !== 'admin') {
    return redirectWithCookies(req, res, home ?? '/login')
  }
  if (pathname.startsWith('/parent') && role !== 'parent' && role !== 'admin') {
    return redirectWithCookies(req, res, home ?? '/login')
  }
  return res
}

function redirectWithCookies(
  req: NextRequest,
  res: NextResponse,
  path: string,
): NextResponse {
  const url = req.nextUrl.clone()
  url.pathname = path
  url.search = ''
  const redirect = NextResponse.redirect(url)
  res.cookies.getAll().forEach((c) => redirect.cookies.set(c))
  return redirect
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|workbox-|worker-|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|txt|xml)).*)',
  ],
}
