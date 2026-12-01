import React from 'react'

const cardStyle: React.CSSProperties = {
  background: '#1a2332',
  border: '1px solid #3b82f6',
  borderRadius: 12,
  padding: 24,
  marginBottom: 24,
  boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
}

interface Props {
  nextSteps: string[]
}

export default function NextSteps({ nextSteps }: Props) {
  return (
    <section style={cardStyle}>
      <h2 style={{ marginTop: 0, textAlign: 'center' }}>Suggested Next Steps</h2>
      {nextSteps.length === 0 ? (
        <p style={{ color: '#888', margin: 0, textAlign: 'center', fontStyle: 'italic' }}>
          No specific suggestions right now. Keep logging activity.
        </p>
      ) : (
        <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 8 }}>
          {nextSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
