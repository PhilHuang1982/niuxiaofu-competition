import { useState, useEffect, useCallback } from 'react'

const CHAR_SPEED = 22
const LINE_PAUSE = 200

const ENTRY_LINES = [
  '有一所学校，没有排名，没有补课，',
  '只有四间教室，和无数个「为什么」。',
  '',
  '自然实验室里，好奇心是唯一的通行证。',
  '艺术画廊里，错误也可以是作品。',
  '生命花园里，成长本身就是答案。',
  'AI实验室里，未来已经开始了。',
  '',
  '还有一头叫牛小福的小牛——',
  '它会听你说话，也会悄悄引导你。',
]

export default function Opening({ onDone }) {
  const [lineIdx, setLineIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [showButton, setShowButton] = useState(false)

  const currentLine = ENTRY_LINES[lineIdx] ?? ''

  useEffect(() => {
    if (showButton) return

    if (lineIdx >= ENTRY_LINES.length) {
      setShowButton(true)
      return
    }

    if (currentLine === '') {
      const t = setTimeout(() => {
        setLineIdx(i => i + 1)
        setCharIdx(0)
      }, LINE_PAUSE)
      return () => clearTimeout(t)
    }

    if (charIdx < currentLine.length) {
      const t = setTimeout(() => setCharIdx(c => c + 1), CHAR_SPEED)
      return () => clearTimeout(t)
    }

    const t = setTimeout(() => {
      setLineIdx(i => i + 1)
      setCharIdx(0)
    }, LINE_PAUSE + 120)
    return () => clearTimeout(t)
  }, [lineIdx, charIdx, currentLine, showButton])

  const skipAll = useCallback(() => {
    setLineIdx(ENTRY_LINES.length)
    setShowButton(true)
  }, [])

  return (
    <div
      onClick={!showButton ? skipAll : undefined}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: '#0d1117',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        cursor: !showButton ? 'pointer' : 'default',
      }}
    >
      {/* Central emoji mascot */}
      <div style={{ fontSize: 72, marginBottom: 40, filter: 'drop-shadow(0 0 20px rgba(255,140,105,.4))' }}>
        🐮
      </div>

      {/* Typed lines */}
      <div style={{
        maxWidth: 480, padding: '0 24px',
        fontFamily: 'var(--font-serif)',
        fontSize: 18, lineHeight: 2.2,
        color: '#e8dcc8',
        textAlign: 'center',
        minHeight: 320,
      }}>
        {ENTRY_LINES.slice(0, lineIdx).map((line, i) => (
          <div key={i} style={{ color: line === '' ? 'transparent' : '#e8dcc8', marginBottom: line === '' ? 8 : 0 }}>
            {line || ' '}
          </div>
        ))}
        {lineIdx < ENTRY_LINES.length && (
          <div>
            {currentLine.slice(0, charIdx)}
            <span style={{ opacity: 0.5 }}>█</span>
          </div>
        )}
      </div>

      {/* Enter button */}
      {showButton && (
        <button
          onClick={onDone}
          style={{
            marginTop: 48,
            padding: '14px 48px',
            background: 'transparent',
            border: '2px solid #e8dcc8',
            borderRadius: 4,
            color: '#e8dcc8',
            fontFamily: 'var(--font-serif)',
            fontSize: 18,
            letterSpacing: '0.2em',
            cursor: 'pointer',
            animation: 'enter-pulse 2s ease-in-out infinite',
          }}
        >
          进入校园
        </button>
      )}

      <style>{`
        @keyframes enter-pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(232,220,200,0) }
          50% { opacity: .75; box-shadow: 0 0 0 8px rgba(232,220,200,0) }
        }
      `}</style>
    </div>
  )
}
