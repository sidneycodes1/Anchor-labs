'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  uploading?: boolean
}

export function FileUpload({ onFileSelect, uploading = false }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null)
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0])
    }
  }, [onFileSelect])

  const onDropRejected = useCallback((rejections: any[]) => {
    const error = rejections[0]?.errors[0]?.message || 'File upload failed'
    setError(error)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/json': ['.json'],
      'image/*': ['.png', '.jpg', '.jpeg']
    }
  })

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-accent bg-accent/5' : 'border-gray-300 hover:border-accent'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        style={{
          borderColor: isDragActive ? 'var(--color-accent)' : undefined,
          backgroundColor: isDragActive ? 'rgba(0, 109, 119, 0.05)' : undefined
        }}
      >
        <input {...getInputProps()} disabled={uploading} />
        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-accent)' }}></div>
              <p className="text-gray-600">Uploading file...</p>
            </>
          ) : (
            <>
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              {isDragActive ? (
                <p className="text-gray-600">Drop the file here</p>
              ) : (
                <p className="text-gray-600">
                  Drag and drop a file here, or click to select
                </p>
              )}
              <p className="text-sm text-gray-400">
                PDF, TXT, JSON, PNG, JPG up to 10MB
              </p>
            </>
          )}
        </div>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}
