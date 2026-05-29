export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', method: req.method })
  }

  let body
  try {
    body = req.body
  } catch (e) {
    return res.status(400).json({ error: 'Invalid JSON body', details: e.message })
  }

  const { messages } = body || {}

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: 'Missing or invalid messages',
      received: { type: typeof messages, isArray: Array.isArray(messages), length: messages?.length },
    })
  }

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'Server config error: DEEPSEEK_API_KEY is not set' })
  }

  let apiRes
  try {
    apiRes = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
      }),
    })
  } catch (e) {
    return res.status(502).json({ error: 'Failed to reach DeepSeek API', details: e.message })
  }

  let data
  try {
    data = await apiRes.json()
  } catch (e) {
    return res.status(502).json({ error: 'Failed to parse DeepSeek response', details: e.message })
  }

  if (!apiRes.ok) {
    return res.status(apiRes.status).json({
      error: 'DeepSeek API error',
      status: apiRes.status,
      details: data,
    })
  }

  const content = data.choices?.[0]?.message?.content
  if (!content) {
    return res.status(502).json({
      error: 'Empty content from DeepSeek',
      raw: JSON.stringify(data).slice(0, 500),
    })
  }

  return res.status(200).json({ content })
}
