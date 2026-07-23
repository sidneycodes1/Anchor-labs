'use client'

import { PrivyProvider } from '@privy-io/react-auth'

const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID

if (!privyAppId) {
  throw new Error('Missing NEXT_PUBLIC_PRIVY_APP_ID')
}

export function PrivyWrapper({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={privyAppId}
      config={{
        loginMethods: ['email'],
        appearance: {
          theme: 'light',
          accentColor: '#006D77',
        },
      }}
    >
      {children}
    </PrivyProvider>
  )
}
