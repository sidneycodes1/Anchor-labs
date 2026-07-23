'use client'

import { useState } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { FileUpload } from '@/components/file-upload'
import { TextInput } from '@/components/text-input'

export default function NewEvidencePage() {
  const { authenticated } = usePrivy()
  const [tab, setTab] = useState<'file' | 'text'>('file')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Please sign in to create evidence</p>
        </div>
      </div>
    )
  }

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file)
    setError(null)
    setUploading(true)

    try {
      // Upload file
      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file')
      }

      const uploadData = await uploadResponse.json()

      // Create anchor event (for now, we'll create a temporary project/org)
      // In production, this would use existing project/org
      const anchorResponse = await fetch('/api/anchor/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: '00000000-0000-0000-0000-000000000001', // Temporary
          orgId: '00000000-0000-0000-0000-000000000001', // Temporary
          materialKind: 'file',
          objectKey: uploadData.path,
          displayName: file.name,
        })
      })

      if (!anchorResponse.ok) {
        throw new Error('Failed to create anchor event')
      }

      const anchorData = await anchorResponse.json()

      // Delete uploaded file (cleanup)
      await fetch(`/api/upload/cleanup?path=${uploadData.path}`, {
        method: 'DELETE'
      })

      // Success
      alert('Evidence created successfully!')
      setSelectedFile(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create evidence')
    } finally {
      setUploading(false)
    }
  }

  const handleTextSubmit = async (content: string, type: 'text' | 'json') => {
    setError(null)
    setUploading(true)

    try {
      // Create anchor event for text/JSON
      const anchorResponse = await fetch('/api/anchor/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: '00000000-0000-0000-0000-000000000001', // Temporary
          orgId: '00000000-0000-0000-0000-000000000001', // Temporary
          materialKind: type,
          displayName: type === 'json' ? 'JSON Data' : 'Text Content',
          rawReceipt: { content } // Store content in receipt for now
        })
      })

      if (!anchorResponse.ok) {
        throw new Error('Failed to create anchor event')
      }

      alert('Evidence created successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create evidence')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-primary)' }}>
            Create New Evidence
          </h1>
          <p className="text-gray-600">
            Create cryptographic evidence from files or text
          </p>
        </div>

        <div className="p-6 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setTab('file')}
              className={`px-4 py-2 rounded-lg ${
                tab === 'file' 
                  ? 'text-white' 
                  : 'bg-gray-100 text-gray-700'
              }`}
              style={{
                backgroundColor: tab === 'file' ? 'var(--color-accent)' : undefined
              }}
            >
              Upload File
            </button>
            <button
              onClick={() => setTab('text')}
              className={`px-4 py-2 rounded-lg ${
                tab === 'text' 
                  ? 'text-white' 
                  : 'bg-gray-100 text-gray-700'
              }`}
              style={{
                backgroundColor: tab === 'text' ? 'var(--color-accent)' : undefined
              }}
            >
              Text / JSON
            </button>
          </div>

          {tab === 'file' ? (
            <>
              <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--color-accent)' }}>
                Upload File
              </h2>
              
              <FileUpload 
                onFileSelect={handleFileSelect} 
                uploading={uploading}
              />

              {selectedFile && !uploading && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-gray-600">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--color-accent)' }}>
                Text / JSON Input
              </h2>
              
              <TextInput 
                onSubmit={handleTextSubmit}
                submitting={uploading}
              />
            </>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
