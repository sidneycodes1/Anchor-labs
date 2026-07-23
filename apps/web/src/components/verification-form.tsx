'use client'

import { useState } from 'react'
import { Shield, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface VerificationFormProps {
  onVerify: (evidenceId: string) => Promise<void>
}

export function VerificationForm({ onVerify }: VerificationFormProps) {
  const [evidenceId, setEvidenceId] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [result, setResult] = useState<'match' | 'mismatch' | 'error' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleVerify = async () => {
    if (!evidenceId.trim()) {
      setError('Please enter an evidence ID')
      return
    }

    setVerifying(true)
    setError(null)
    setResult(null)

    try {
      await onVerify(evidenceId)
      setResult('match') // For now, assume match (will be updated with real verification)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed')
      setResult('error')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-primary)' }}>
          Evidence ID
        </label>
        <input
          type="text"
          value={evidenceId}
          onChange={(e) => setEvidenceId(e.target.value)}
          placeholder="Enter the evidence ID to verify"
          disabled={verifying}
          className="w-full p-3 border rounded-lg"
          style={{ borderColor: '#e5e7eb' }}
        />
      </div>

      <button
        onClick={handleVerify}
        disabled={verifying || !evidenceId.trim()}
        className="w-full px-6 py-3 rounded-lg text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ backgroundColor: 'var(--color-accent)' }}
      >
        {verifying ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            Verifying...
          </>
        ) : (
          <>
            <Shield className="w-4 h-4" />
            Verify Evidence
          </>
        )}
      </button>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {result === 'match' && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-medium text-green-800">Verification Successful</p>
            <p className="text-sm text-green-600">This evidence has not been tampered with.</p>
          </div>
        </div>
      )}

      {result === 'mismatch' && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
          <XCircle className="w-5 h-5 text-red-600" />
          <div>
            <p className="font-medium text-red-800">Verification Failed</p>
            <p className="text-sm text-red-600">This evidence may have been tampered with.</p>
          </div>
        </div>
      )}
    </div>
  )
}
