import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const protectedRoutes = ['/dashboard', '/new', '/projects']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  )

  if (isProtectedRoute) {
    // For now, we'll check for a simple session cookie
    // In production, this would verify the Privy session
    const sessionCookie = request.cookies.get('privy-session')
    
    if (!sessionCookie) {
      // Redirect to home with return URL
      const returnUrl = encodeURIComponent(pathname)
      return NextResponse.redirect(new URL(`/?return=${returnUrl}`, request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/new/:path*', '/projects/:path*'],
}
