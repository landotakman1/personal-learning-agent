import React from 'react'

const navStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  gap: 8,
  marginBottom: 24
}

const buttonStyle = (active: boolean): React.CSSProperties => ({
  padding: '8px 16px',
  background: active ? '#3b82f6' : '#2a2a2a',
  color: 'white',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 500
})

type View = 'profile' | 'log' | 'history'

interface Props {
  current: View
  onChange: (view: View) => void
}

export default function Nav({ current, onChange }: Props) {
  return (
    <nav style={navStyle}>
      <button style={buttonStyle(current === 'profile')} onClick={() => onChange('profile')}>
        Profile
      </button>
      <button style={buttonStyle(current === 'log')} onClick={() => onChange('log')}>
        Log Activity
      </button>
      <button style={buttonStyle(current === 'history')} onClick={() => onChange('history')}>
        History & Summaries
      </button>
    </nav>
  )
}
