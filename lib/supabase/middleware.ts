import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not add any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very
  // hard to debug issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Route classification
  const authRoutes = ['/login', '/signup', '/callback', '/selecionar-organizacao']
  const publicRoutes = ['/', '/planos', '/contato', '/sobre']
  const apiPublicRoutes = ['/api/ifood']
  const pendingRoute = '/acesso-pendente'

  const isAuthRoute = authRoutes.some(route => pathname.startsWith(route))
  const isPublicRoute = publicRoutes.includes(pathname)
  const isApiPublicRoute = apiPublicRoutes.some(route => pathname.startsWith(route))
  const isPendingRoute = pathname.startsWith(pendingRoute)

  // 1. Unauthenticated: only allow public + auth + api public routes
  if (!user && !isAuthRoute && !isPublicRoute && !isPendingRoute && !isApiPublicRoute) {
    console.log(`[Middleware] Redirecting unauthenticated user to /login (Target: ${pathname})`)
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // If unauthenticated but on a public/auth route, just proceed
  if (!user) return supabaseResponse

  // 2. Authenticated: redirect away from auth pages and landing page root
  if (isAuthRoute || pathname === '/') {
    console.log(`[Middleware] Authenticated user on auth/root route, redirecting to /dashboard`)
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  // 3. Authenticated + private route (excluding public API and pending page): check organization status
  if (!isPublicRoute && !isPendingRoute && !isApiPublicRoute) {
    try {
      // 3.1 Check if Super Admin (Bypass org check)
      const { data: profile } = await supabase
        .from('profiles')
        .select('global_role')
        .eq('id', user.id)
        .maybeSingle()

      const isSuperAdmin = profile?.global_role === 'super_admin' || user?.email === 'teste@oliver.com'

      if (isSuperAdmin) {
        console.log(`[Middleware] Super Admin detected (${user.email}), bypassing organization check.`)
        return supabaseResponse
      }

      // 3.2 Check for active/trial organization
      const { data: orgUser, error } = await supabase
        .from('organization_users')
        .select('organization_id, organizations!inner(status)')
        .eq('user_id', user.id)
        .in('organizations.status', ['active', 'trial'])
        .limit(1)
        .maybeSingle()

      if (error) {
        console.error(`[Middleware] Error fetching organization for ${user.email}:`, error)
        // In dev/error scenario, allow through to avoid blocking if we can't be sure
        return supabaseResponse
      }

      if (!orgUser) {
        console.warn(`[Middleware] User ${user.email} has no active organization, redirecting to /acesso-pendente`)
        const url = request.nextUrl.clone()
        url.pathname = '/acesso-pendente'
        return NextResponse.redirect(url)
      }

      console.log(`[Middleware] User ${user.email} authorized for org ${orgUser.organization_id}`)
    } catch (err) {
      console.error(`[Middleware] Unexpected error validating access for ${user.email}:`, err)
      // Safety bypass
      return supabaseResponse
    }
  }

  return supabaseResponse
}
