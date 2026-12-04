import React from 'react'
import type { Profile, Activity } from '../types'

const primaryButton: React.CSSProperties = {
  padding: '9px 16px',
  background: '#3b82f6',
  color: 'white',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
}

const secondaryButton: React.CSSProperties = {
  padding: '9px 16px',
  background: '#2a2a2a',
  color: '#eee',
  border: '1px solid #444',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 500
}

interface Props {
  profile: Profile
  activities: Activity[]
  onImport: (data: { profile: Profile; activities: Activity[] }) => void
  onLoadSample?: () => void
}

export default function DataControls({ profile, activities, onImport, onLoadSample }: Props) {
  const exportData = () => {
    const data = { profile, activities }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `personal-learning-agent-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        if (data.profile && data.activities) {
          onImport(data)
          alert('Data imported successfully.')
        } else {
          alert('Invalid backup file.')
        }
      } catch {
        alert('Could not parse the file.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
      <button onClick={exportData} style={primaryButton}>Export Data</button>
      <label style={{ ...secondaryButton, display: 'inline-block' }}>
        Import Data
        <input
          type="file"
          accept=".json"
          onChange={handleImport}
          style={{ display: 'none' }}
        />
      </label>
      {onLoadSample && (
        <button onClick={onLoadSample} style={secondaryButton}>Load Sample Data</button>
      )}
    </div>
  )
}
