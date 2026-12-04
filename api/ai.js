const GROQ_API_KEY = process.env.GROQ_API_KEY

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
    prompt = `You are a career and learning advisor. Based on the user's background and career goals, suggest 2-3 new skill areas they should consider tracking. Do not repeat existing ones. Keep suggestions practical and relevant.

Background: ${background || 'Not provided'}
Career Goals: ${goals || 'Not provided'}
Existing skill areas: ${(existing || []).join(', ') || 'None'}

Return only a JSON array of short strings, nothing else.`
  } else if (type === 'next-steps') {
    const activitySummary = (recentActivities || [])
      .slice(0, 8)
      .map(a => `${a.skillArea}: ${a.minutes} min - ${a.description}`)
      .join('\n')

    prompt = `You are a learning coach. Suggest 2-3 short, specific, actionable next steps for the user. Tie them directly to their goals and recent activity. Keep each suggestion to one sentence.

Background: ${background || 'Not provided'}
Career Goals: ${goals || 'Not provided'}
Recent activity:
${activitySummary || 'No recent activity'}

Return only a JSON array of strings, nothing else.`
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
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.6,
        max_tokens: 250
      })
    })

    if (!groqRes.ok) {
      const err = await groqRes.text()
      return res.status(500).json({ error: 'Groq request failed', details: err })
    }

    const data = await groqRes.json()
    const text = data.choices[0].message.content.trim()

    let result
    try {
      result = JSON.parse(text)
    } catch {
      result = text.split('\n').map(s => s.replace(/^[-*]\s*/, '').trim()).filter(Boolean)
    }

    return res.status(200).json({ result })
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' })
  }
}
