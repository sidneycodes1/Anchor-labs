'use client'

import { usePrivy } from '@privy-io/react-auth'
import { useEffect } from 'react'

export function AuthButton() {
  const { login, logout, authenticated, user } = usePrivy()

  // Upsert user to database when authenticated
  useEffect(() => {
    if (authenticated && user) {
      upsertUser()
    }
  }, [authenticated, user])

  const upsertUser = async () => {
    if (!user) return
    
    try {
      await fetch('/api/auth/upsert-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          privyUserId: user.id,
          email: user.email?.address,
          name: user.google?.name || null
        })
      })
    } catch (error) {
      console.error('Failed to upsert user:', error)
    }
  }

  if (authenticated) {
    return (
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">
          {user?.email?.address}
        </span>
        <button
          onClick={logout}
          className="px-4 py-2 rounded-lg border"
          style={{ 
            borderColor: 'var(--color-accent)',
            color: 'var(--color-accent)'
          }}
        >
          Sign Out
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => login()}
      className="px-4 py-2 rounded-lg text-white"
      style={{ backgroundColor: 'var(--color-accent)' }}
    >
      Sign In with Email
    </button>
  )
}
