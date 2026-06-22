const DIFY_BASE = '/v1'

function stripThinking(text) {
  if (!text) return text
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<thinking>[\s\S]*?<\/thinking>/gi, '')
    .trim()
}

const AGENT_KEYS = {
  '牛小福':  'app-zUNIEgXHZy9caDs90ZWK9Hr0',
  '自然老师': 'app-TV0aIAWeKjGSrEkvS3E9Yk56',
  '艺术老师': 'app-P9XD7vk21lCV0Q0dRIjefmb5',
  '生命老师': 'app-gousM6NPWaOVUV0H7jnvVeEW',
  'AI老师':   'app-fYaiwXpsGxn8SKcQmfYKU5Wb',
}

/**
 * @param {{ agentName: string, message: string, conversationId?: string }}
 * @returns {Promise<{ text: string, conversationId: string }>}
 */
export async function sendDifyMessage({ agentName, message, conversationId = '' }) {
  const apiKey = AGENT_KEYS[agentName]
  if (!apiKey) throw new Error(`Unknown agent: ${agentName}`)

  const body = JSON.stringify({
    inputs: {},
    query: message,
    response_mode: 'blocking',
    conversation_id: conversationId,
    user: 'student',
  })

  let lastErr
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise(r => setTimeout(r, 2000))
    try {
      const res = await fetch(`${DIFY_BASE}/chat-messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body,
        signal: AbortSignal.timeout(40000),   // 40s 超时，避免无限等待
      })

      if (res.ok) {
        const data = await res.json()
        if (data.answer) return { text: stripThinking(data.answer), conversationId: data.conversation_id }
        lastErr = new Error(data.message || 'Empty response')
        continue
      }

      const err = await res.json().catch(() => ({}))
      if (res.status < 500) throw new Error(err.message || `HTTP ${res.status}`)
      lastErr = new Error(err.message || `HTTP ${res.status}`)
    } catch (e) {
      if (e.name === 'TimeoutError') { lastErr = e; continue }
      if (e.name === 'AbortError') { lastErr = e; continue }
      lastErr = e
    }
  }
  throw lastErr
}
