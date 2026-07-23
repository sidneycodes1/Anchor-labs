'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AuthButton } from './auth-button'
import { Anchor, Plus, Shield, LayoutDashboard } from 'lucide-react'

export function Navigation() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'Home', icon: Anchor },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/new', label: 'New Evidence', icon: Plus },
    { href: '/verify', label: 'Verify', icon: Shield },
  ]

  return (
    <nav className="border-b" style={{ borderColor: '#e5e7eb' }}>
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <Anchor className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
              <span className="font-bold text-lg" style={{ color: 'var(--color-primary)' }}>
                AnchorLab
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-4">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive 
                        ? 'text-white' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    style={{
                      backgroundColor: isActive ? 'var(--color-accent)' : undefined
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          <AuthButton />
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden flex items-center gap-2 mt-4 overflow-x-auto pb-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  isActive 
                    ? 'text-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                style={{
                  backgroundColor: isActive ? 'var(--color-accent)' : undefined
                }}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
