'use client'

import { usePrivy } from '@privy-io/react-auth'
import { ArrowRight, Shield, Clock, FileText } from 'lucide-react'

export default function Home() {
  const { authenticated } = usePrivy()

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary)' }}>
        <div className="max-w-6xl mx-auto px-4 py-20">
          <div className="max-w-2xl">
            <h1 className="text-5xl font-bold mb-4 text-white">
              Prove it happened. Prove it hasn't changed.
            </h1>
            <p className="text-xl mb-8 text-gray-200">
              DeSci provenance/trust web app using the Vera Anchor SDK
            </p>
            {!authenticated ? (
              <div className="flex gap-4">
                <a
                  href="/dashboard"
                  className="px-6 py-3 rounded-lg text-white flex items-center gap-2"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <a
                href="/new"
                className="px-6 py-3 rounded-lg text-white flex items-center gap-2"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                Create Evidence
                <ArrowRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-12 text-center" style={{ color: 'var(--color-primary)' }}>
          How It Works
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--color-accent)' }}>
              <FileText className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-primary)' }}>
              Create Evidence
            </h3>
            <p className="text-gray-600">
              Upload files or enter text/JSON to create cryptographic evidence
            </p>
          </div>

          <div className="p-6 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--color-accent)' }}>
              <Clock className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-primary)' }}>
              Trust Timeline
            </h3>
            <p className="text-gray-600">
              View your evidence history with chronological tracking
            </p>
          </div>

          <div className="p-6 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--color-accent)' }}>
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-primary)' }}>
              Verify Integrity
            </h3>
            <p className="text-gray-600">
              Run tamper tests to verify evidence hasn't been modified
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
