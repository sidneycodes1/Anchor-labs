'use client'

import { useState } from 'react'
import { Download, FileText } from 'lucide-react'

interface CertificateButtonProps {
  anchorEventId: string
  displayName: string
  disabled?: boolean
}

export function CertificateButton({ anchorEventId, displayName, disabled = false }: CertificateButtonProps) {
  const [generating, setGenerating] = useState(false)

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/certificate/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ anchorEventId, displayName })
      })

      if (!response.ok) {
        throw new Error('Failed to generate certificate')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `certificate-${displayName.replace(/\s+/g, '-')}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Certificate generation error:', error)
      alert('Failed to generate certificate')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={disabled || generating}
      className="px-4 py-2 rounded-lg border flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        borderColor: 'var(--color-accent)',
        color: 'var(--color-accent)'
      }}
    >
      {generating ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2" style={{ borderColor: 'var(--color-accent)' }}></div>
          Generating...
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          Certificate
        </>
      )}
    </button>
  )
}
