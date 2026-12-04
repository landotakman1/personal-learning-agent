const GROQ_API_KEY = process.env.GROQ_API_KEY

function parseJSONArray(text) {
  const match = text.match(/\[[\s\S]*\]/)
  if (!match) return null
  try {
    const parsed = JSON.parse(match[0])
    if (Array.isArray(parsed)) return parsed
  } catch {}
  return null
}

function cleanSkillSuggestions(items) {
  return items
    .map(s => String(s).replace(/^["']|["']$/g, '').trim())
    .filter(s => s.length >= 2 && s.length <= 40 && !s.includes('.'))
    .slice(0, 4)
}

function cleanNextSteps(items) {
  return items
    .map(s => String(s).replace(/^["']|["']$/g, '').trim())
    .filter(s => s.length >= 15 && s.length <= 160)
    .slice(0, 3)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: 'Server missing API key' })
  }

  const { type, background, goals, existing, recentActivities } = req.body

  let systemPrompt = ''
  let userPrompt = ''

  if (type === 'suggest-skills') {
    systemPrompt = 'You are a career advisor. Return ONLY a JSON array of 2-3 short skill names (1-3 words each). No sentences, no explanations, no markdown.'
    userPrompt = `Background: ${background || 'developer'}
Goals: ${goals || 'improve skills'}
Already tracking: ${(existing || []).join(', ') || 'none'}

Suggest 2-3 NEW skill areas they should track. Return ONLY a JSON array like ["PostgreSQL", "System Design"]`
  } else if (type === 'next-steps') {
    const activitySummary = (recentActivities || [])
      .slice(0, 5)
      .map(a => `${a.skillArea} (${a.minutes}min)`)
      .join(', ')

    systemPrompt = 'You are a learning coach. Return ONLY a JSON array of 2-3 short actionable next steps. Each step must be under 120 characters. No extra text.'
    userPrompt = `Background: ${background || 'developer'}
Goals: ${goals || 'improve skills'}
Recent activity: ${activitySummary || 'none yet'}

Suggest 2-3 specific next steps. Return ONLY a JSON array like ["Spend 30 min on system design patterns", "Log a PostgreSQL practice session"]`
  } else {
    return res.status(400).json({ error: 'Invalid type' })
  }

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 150
      })
    })

    if (!groqRes.ok) {
      const errText = await groqRes.text()
      console.error('Groq error:', errText)
      return res.status(500).json({ error: 'AI request failed' })
    }

    const data = await groqRes.json()
    const text = data.choices?.[0]?.message?.content?.trim() || ''

    const parsed = parseJSONArray(text)
    if (!parsed) {
      return res.status(200).json({ result: [] })
    }

    const cleaned = type === 'suggest-skills' 
      ? cleanSkillSuggestions(parsed) 
      : cleanNextSteps(parsed)

    return res.status(200).json({ result: cleaned })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal error' })
  }
}
