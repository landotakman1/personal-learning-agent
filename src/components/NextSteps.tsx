import React, { useState } from 'react'
import { generateAINextSteps } from '../lib/ai'

const cardStyle: React.CSSProperties = {
  background: '#1a2332',
  border: '1px solid #3b82f6',
  borderRadius: 12,
  padding: 24,
  marginBottom: 24,
  boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
}

const buttonStyle: React.CSSProperties = {
  padding: '8px 16px',
  background: '#3b82f6',
  color: 'white',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 500
}

interface Props {
  nextSteps: string[]
  background: string
  goals: string
  recentActivities: { skillArea: string; minutes: number; description: string }[]
}

export default function NextSteps({ nextSteps, background, goals, recentActivities }: Props) {
  const [aiSteps, setAiSteps] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const result = await generateAINextSteps(background, goals, recentActivities)
      setAiSteps(result)
    } catch (err) {
      alert('Could not generate AI next steps. Check your API key.')
    }
    setLoading(false)
  }

  const displaySteps = aiSteps.length > 0 ? aiSteps : nextSteps

  return (
    <section style={cardStyle}>
      <h2 style={{ marginTop: 0, textAlign: 'center' }}>Suggested Next Steps</h2>
      
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <button onClick={handleGenerate} disabled={loading} style={buttonStyle}>
          {loading ? 'Generating...' : 'Generate with AI'}
        </button>
      </div>

      {displaySteps.length === 0 ? (
        <p style={{ color: '#888', margin: 0, textAlign: 'center', fontStyle: 'italic' }}>
          No specific suggestions right now. Log some activity or click Generate with AI.
        </p>
      ) : (
        <ul style={{ paddingLeft: 20, margin: 0, display: 'grid', gap: 8 }}>
          {displaySteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
