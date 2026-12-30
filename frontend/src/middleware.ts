import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_PREFIXES = ['/dashboard', '/projects', '/portfolios', '/profile', '/admin', '/notifications']
const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password']

/** Cờ do backend đặt, KHÔNG phải credential. Middleware chỉ điều hướng; phân quyền thật nằm ở
 * backend. */
const SESSION_FLAG_COOKIE = 'has-session'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasSession = request.cookies.get(SESSION_FLAG_COOKIE)?.value === '1'

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route)

  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
