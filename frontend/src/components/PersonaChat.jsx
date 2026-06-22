import { useState, useRef, useEffect } from 'react'
import { sendDifyMessage } from '../lib/dify-api'
import { extractRoleTag } from '../lib/role-tag'

/**
 * Free-chat component that calls a Dify agent directly.
 * Props:
 *   agentName   - key in AGENT_KEYS (e.g. '牛小福', '自然老师')
 *   accentColor - optional hex for send button + user bubble color
 *   onRoleTag   - callback(roleName) when agent response contains [ROLE:xxx]
 */
export default function PersonaChat({ agentName, accentColor = '#d97757', onRoleTag }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const convId = useRef('')
  const bottomRef = useRef(null)

  useEffect(() => {
    convId.current = ''
    setMessages([])
  }, [agentName])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text || busy) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text }])
    setBusy(true)
    try {
      const { text: raw, conversationId } = await sendDifyMessage({
        agentName,
        message: text,
        conversationId: convId.current,
      })
      convId.current = conversationId
      const { cleanText, role } = extractRoleTag(raw)
      setMessages(prev => [...prev, { role: 'ai', text: cleanText }])
      if (role) onRoleTag?.(role)
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: `出错了：${err.message}` }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      fontFamily: 'var(--font-serif)',
    }}>
      {/* Message list */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '12px 16px',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: 'flex',
            justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            <div style={{
              maxWidth: '75%', padding: '10px 14px', borderRadius: 14,
              fontSize: 15, lineHeight: 1.65, whiteSpace: 'pre-wrap',
              background: m.role === 'user' ? accentColor : 'var(--paper-50)',
              color: m.role === 'user' ? '#fff' : 'var(--ink-900)',
              border: m.role === 'user' ? 'none' : '1.5px solid var(--line-mid)',
              boxShadow: m.role === 'user'
                ? `0 3px 0 ${accentColor}99`
                : '0 3px 0 var(--line-mid)',
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {busy && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{
              padding: '10px 18px', borderRadius: 14,
              background: 'var(--paper-50)', border: '1.5px solid var(--line-mid)',
              fontSize: 20, letterSpacing: 6, color: 'var(--ink-300)',
            }}>···</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={(e) => { e.preventDefault(); send() }}
        style={{
          display: 'flex', gap: 8, padding: '10px 14px',
          borderTop: '1.5px solid var(--line-mid)',
          background: 'var(--paper-50)',
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={busy ? '对方正在思考…' : '说点什么…'}
          disabled={busy}
          style={{
            flex: 1, padding: '9px 14px',
            border: '1.5px solid var(--line-mid)', borderRadius: 22,
            fontFamily: 'var(--font-serif)', fontSize: 15,
            background: 'var(--paper-100)', color: 'var(--ink-900)',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          style={{
            padding: '9px 20px', borderRadius: 22, border: 'none',
            background: accentColor, color: '#fff',
            fontFamily: 'var(--font-serif)', fontSize: 15,
            cursor: 'pointer', fontWeight: 600,
            opacity: (!input.trim() || busy) ? 0.45 : 1,
          }}
        >说</button>
      </form>
    </div>
  )
}
