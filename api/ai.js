const GROQ_API_KEY = process.env.GROQ_API_KEY

function cleanAIResponse(text) {
  // Try JSON first
  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) {
      return parsed
        .map(s => String(s).replace(/^["']|["']$/g, '').trim())
        .filter(s => s.length > 10 && s.length < 200)
        .slice(0, 3)
    }
  } catch {}

  // Fallback: split lines and clean
  return text
    .split('\n')
    .map(line => line.replace(/^[-*\d.)\s]+/, '').replace(/^["']|["']$/g, '').trim())
    .filter(line => line.length > 15 && line.length < 180)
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

  let prompt = ''
  if (type === 'suggest-skills') {
    prompt = `Suggest 2-3 new skill areas based on the user's background and goals. Do not repeat existing ones.

Background: ${background || 'Not provided'}
Goals: ${goals || 'Not provided'}
Existing: ${(existing || []).join(', ') || 'None'}

Return ONLY a JSON array of short strings. Example: ["PostgreSQL", "System Design"]`
  } else if (type === 'next-steps') {
    const activitySummary = (recentActivities || [])
      .slice(0, 6)
      .map(a => `${a.skillArea}: ${a.minutes}min`)
      .join(', ')

    prompt = `Give 2-3 short, specific next steps for this learner. Keep each under 120 characters.

Background: ${background || 'Not provided'}
Goals: ${goals || 'Not provided'}
Recent activity: ${activitySummary || 'none'}

Return ONLY a JSON array of strings. No extra text. Example: ["Spend 30 min on system design patterns", "Log a PostgreSQL practice session"]`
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
        model: 'openai/gpt-oss-20b',
        messages: [
          { role: 'system', content: 'You return only valid JSON arrays of short strings. No markdown, no explanations.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 200
      })
    })

    if (!groqRes.ok) {
      return res.status(500).json({ error: 'Groq request failed' })
    }

    const data = await groqRes.json()
    const text = data.choices[0].message.content.trim()
    const result = cleanAIResponse(text)

    // Fallback if cleanup still fails
    if (result.length === 0) {
      return res.status(200).json({ 
        result: [
          'Review your goals and log one focused session this week',
          'Pick one skill area and spend 30 minutes on a small practice task'
        ] 
      })
    }

    return res.status(200).json({ result })
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' })
  }
}
