'use client'

import { Clock, FileText, Database, CheckCircle, AlertCircle } from 'lucide-react'
import { CertificateButton } from './certificate-button'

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

interface TrustTimelineProps {
  events: AnchorEvent[]
}

export function TrustTimeline({ events }: TrustTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No evidence events yet</p>
      </div>
    )
  }

  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  const getKindIcon = (kind: string) => {
    switch (kind) {
      case 'file':
        return <FileText className="w-5 h-5" />
      case 'text':
        return <FileText className="w-5 h-5" />
      case 'json':
        return <Database className="w-5 h-5" />
      default:
        return <FileText className="w-5 h-5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'local_only':
        return 'text-gray-600'
      case 'pending_submit':
        return 'text-yellow-600'
      case 'submitted':
        return 'text-blue-600'
      case 'failed':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusIcon = (status: string, certificateIssued: boolean) => {
    if (certificateIssued) {
      return <CheckCircle className="w-5 h-5 text-green-600" />
    }
    if (status === 'failed') {
      return <AlertCircle className="w-5 h-5 text-red-600" />
    }
    return <Clock className="w-5 h-5 text-gray-400" />
  }

  return (
    <div className="space-y-4">
      {sortedEvents.map((event, index) => (
        <div
          key={event.id}
          className="relative pl-8 pb-8 border-l-2"
          style={{ borderColor: '#e5e7eb' }}
        >
          <div className="absolute left-0 top-0 w-6 h-6 rounded-full flex items-center justify-center"
            style={{ 
              backgroundColor: 'var(--color-accent)',
              transform: 'translateX(-12px)'
            }}
          >
            {getKindIcon(event.material_kind)}
          </div>

          <div className="p-4 rounded-lg border" style={{ backgroundColor: 'white', borderColor: '#e5e7eb' }}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold" style={{ color: 'var(--color-primary)' }}>
                  {event.display_name}
                </h3>
                <span className={`text-sm ${getStatusColor(event.anchor_status)}`}>
                  {event.anchor_status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(event.anchor_status, event.certificate_issued)}
                <CertificateButton 
                  anchorEventId={event.id}
                  displayName={event.display_name}
                />
              </div>
            </div>

            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{new Date(event.created_at).toLocaleString()}</span>
              </div>

              {event.program && (
                <div>
                  <span className="font-medium">Program:</span> {event.program}
                </div>
              )}

              {event.version_label && (
                <div>
                  <span className="font-medium">Version:</span> {event.version_label}
                </div>
              )}

              {event.certificate_issued && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Certificate issued</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
