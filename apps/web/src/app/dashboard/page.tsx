'use client'

import { usePrivy } from '@privy-io/react-auth'
import { useState, useEffect } from 'react'
import { TrustTimeline } from '@/components/trust-timeline'
import { Plus } from 'lucide-react'

interface AnchorEvent {
  id: string
  material_kind: 'file' | 'text' | 'json'
  display_name: string
  anchor_status: 'local_only' | 'pending_submit' | 'submitted' | 'failed'
  created_at: string
  program?: string
  version_label?: string
  certificate_issued: boolean
}

export default function DashboardPage() {
  const { authenticated, user } = usePrivy()
  const [events, setEvents] = useState<AnchorEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authenticated) {
      fetchEvents()
    }
  }, [authenticated])

  const fetchEvents = async () => {
    try {
      // For now, fetch all events (in production, would filter by user's org)
      const response = await fetch('/api/anchor/events?orgId=00000000-0000-0000-0000-000000000001')
      if (response.ok) {
        const data = await response.json()
        setEvents(data.events || [])
      }
    } catch (error) {
      console.error('Failed to fetch events:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Please sign in to access the dashboard</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-primary)' }}>
              Dashboard
            </h1>
            <p className="text-gray-600">
              Welcome, {user?.email?.address}
            </p>
          </div>
          <a
            href="/new"
            className="px-4 py-2 rounded-lg text-white flex items-center gap-2"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            <Plus className="w-4 h-4" />
            New Evidence
          </a>
        </div>

        <div className="p-6 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
          <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--color-accent)' }}>
            Trust Timeline
          </h2>
          
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              <p>Loading events...</p>
            </div>
          ) : (
            <TrustTimeline events={events} />
          )}
        </div>
      </div>
    </div>
  )
}
