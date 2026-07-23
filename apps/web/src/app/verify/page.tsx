'use client'

import { VerificationForm } from '@/components/verification-form'
import { Shield } from 'lucide-react'

export default function VerifyPage() {
  const handleVerify = async (evidenceId: string) => {
    const response = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ evidenceId })
    })

    if (!response.ok) {
      throw new Error('Verification failed')
    }

    return await response.json()
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8" style={{ color: 'var(--color-accent)' }} />
            <h1 className="text-3xl font-bold" style={{ color: 'var(--color-primary)' }}>
              Verify Evidence
            </h1>
          </div>
          <p className="text-gray-600">
            Check if evidence has been tampered with
          </p>
        </div>

        <div className="p-6 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
          <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--color-accent)' }}>
            Tamper Test
          </h2>
          
          <VerificationForm onVerify={handleVerify} />

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium mb-2" style={{ color: 'var(--color-primary)' }}>
              How it works
            </h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Enter the evidence ID from your Trust Timeline</li>
              <li>• The system will verify the cryptographic proof</li>
              <li>• Results show if the evidence is authentic or tampered</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
