'use client'

import { useState } from 'react'

interface TextInputProps {
  onSubmit: (content: string, type: 'text' | 'json') => void
  submitting?: boolean
}

export function TextInput({ onSubmit, submitting = false }: TextInputProps) {
  const [content, setContent] = useState('')
  const [type, setType] = useState<'text' | 'json'>('text')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = () => {
    setError(null)
    
    if (!content.trim()) {
      setError('Content cannot be empty')
      return
    }

    if (type === 'json') {
      try {
        JSON.parse(content)
      } catch (e) {
        setError('Invalid JSON format')
        return
      }
    }

    onSubmit(content, type)
  }

  return (
    <div className="w-full">
      <div className="flex gap-4 mb-4">
        <button
          onClick={() => setType('text')}
          className={`px-4 py-2 rounded-lg ${
            type === 'text' 
              ? 'text-white' 
              : 'bg-gray-100 text-gray-700'
          }`}
          style={{
            backgroundColor: type === 'text' ? 'var(--color-accent)' : undefined
          }}
        >
          Plain Text
        </button>
        <button
          onClick={() => setType('json')}
          className={`px-4 py-2 rounded-lg ${
            type === 'json' 
              ? 'text-white' 
              : 'bg-gray-100 text-gray-700'
          }`}
          style={{
            backgroundColor: type === 'json' ? 'var(--color-accent)' : undefined
          }}
        >
          JSON
        </button>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={submitting}
        placeholder={
          type === 'text' 
            ? 'Enter your text content here...' 
            : 'Enter your JSON content here...'
        }
        className="w-full h-64 p-4 border rounded-lg font-mono text-sm resize-none"
        style={{
          borderColor: '#e5e7eb',
          fontFamily: type === 'json' ? 'var(--font-mono)' : 'var(--font-sans)'
        }}
      />

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      <button
        onClick={handleSubmit}
        disabled={submitting || !content.trim()}
        className="mt-4 px-6 py-2 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          backgroundColor: 'var(--color-accent)'
        }}
      >
        {submitting ? 'Creating Evidence...' : 'Create Evidence'}
      </button>
    </div>
  )
}
