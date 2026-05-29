export async function chat(messages) {
  let res
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'deepseek-chat', messages }),
    })
  } catch (e) {
    throw new Error(`fetch 失败: ${e.message}`)
  }

  if (!res.ok) {
    let body
    try {
      body = await res.json()
    } catch (e) {
      throw new Error(`HTTP ${res.status} - 无法解析响应 JSON: ${e.message}`)
    }
    throw new Error(`HTTP ${res.status}: ${JSON.stringify(body)}`)
  }

  let data
  try {
    data = await res.json()
  } catch (e) {
    throw new Error(`JSON 解析失败: ${e.message}`)
  }

  const content = data.content ?? data.choices?.[0]?.message?.content
  if (!content || typeof content !== 'string' || !content.trim()) {
    throw new Error(`AI response content is empty, raw: ${JSON.stringify(data).slice(0, 300)}`)
  }

  return content
}
