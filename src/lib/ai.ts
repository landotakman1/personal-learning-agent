export async function suggestSkillAreas(background: string, goals: string, existing: string[]): Promise<string[]> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'suggest-skills',
      background,
      goals,
      existing
    })
  })

  if (!res.ok) throw new Error('AI request failed')
  const data = await res.json()
  return data.result
}

export async function generateAINextSteps(
  background: string,
  goals: string,
  recentActivities: { skillArea: string; minutes: number; description: string }[]
): Promise<string[]> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'next-steps',
      background,
      goals,
      recentActivities
    })
  })

  if (!res.ok) throw new Error('AI request failed')
  const data = await res.json()
  return data.result
}
