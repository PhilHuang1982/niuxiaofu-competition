import { useState, useEffect } from 'react'
import { CharPortrait } from './characters/CharPortrait'
import { useTypewriter } from '../lib/useTypewriter'

function NamePlate({ name, sub, accent = '#d97757' }) {
  return (
    <div style={{
      position: 'absolute', left: 24, top: -38,
      background: 'var(--ink-900)',
      color: 'var(--paper-50)',
      padding: '8px 18px 8px 14px',
      borderRadius: '4px 4px 4px 4px',
      fontFamily: 'var(--font-serif)',
      fontSize: 17, letterSpacing: '0.06em',
      boxShadow: '0 4px 0 rgba(0,0,0,.25)',
      display: 'flex', alignItems: 'baseline', gap: 10,
      userSelect: 'none', zIndex: 2,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 99, background: accent, display: 'inline-block', flexShrink: 0 }} />
      <span style={{ fontWeight: 600 }}>{name}</span>
      {sub && <span style={{ color: 'var(--paper-300)', fontSize: 11, letterSpacing: '0.15em' }}>{sub}</span>}
    </div>
  )
}

function ChoiceButton({ label, onClick, index, disabled }) {
  return (
    <button type="button" className="rpg-choice no-select" onClick={onClick} disabled={disabled}>
      <span className="rpg-choice-num">{index + 1}</span>
      <span className="rpg-choice-label">{label}</span>
    </button>
  )
}

function FreeformInput({ onSend, busy, accent }) {
  const [v, setV] = useState('')
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const t = v.trim(); if (!t || busy) return; setV(''); onSend(t) }}
      style={{ display: 'flex', gap: 8, marginTop: 8 }}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={busy ? '对方正在思考…' : '想问点什么…'}
        disabled={busy}
        style={{
          flex: 1, padding: '9px 14px',
          border: '1.5px solid rgba(255,255,255,.22)', borderRadius: 22,
          fontFamily: 'var(--font-serif)', fontSize: 15,
          background: 'rgba(255,255,255,.1)', color: 'var(--paper-50)',
          outline: 'none',
        }}
      />
      <button
        type="submit"
        disabled={!v.trim() || busy}
        style={{
          padding: '9px 20px', borderRadius: 22, border: 'none',
          background: accent, color: '#fff',
          fontFamily: 'var(--font-serif)', fontSize: 15,
          cursor: 'pointer', fontWeight: 600,
          opacity: (!v.trim() || busy) ? 0.45 : 1,
          flexShrink: 0,
        }}
      >{busy ? '···' : '说'}</button>
    </form>
  )
}

/**
 * RPG-style dialog box.
 * Props:
 *   speaker      - character name key for CharPortrait
 *   name         - display name shown in nameplate
 *   nameSub      - subtitle in nameplate (optional)
 *   text         - current line text (typewritten)
 *   choices      - array of { label, action } or null
 *   onChoose     - callback(action)
 *   onFree       - if provided, shows freeform input (chat mode)
 *   busy         - disables freeform input while AI is thinking
 *   dark         - use dark semi-transparent background
 *   speed        - ms per character (default 18)
 *   accent       - color dot in nameplate
 *   onClose      - show × close button if provided
 */
export default function RPGDialog({
  speaker,
  name,
  nameSub,
  text,
  choices = null,
  onChoose,
  onFree,
  busy = false,
  dark = false,
  speed = 18,
  accent,
  onClose,
}) {
  const resolvedAccent = accent || '#d97757'
  const { shown, done, skip } = useTypewriter(text, speed)

  useEffect(() => {
    function onKey(e) {
      if (!done && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault()
        skip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, skip])

  function handleBoxClick() {
    if (!done) { skip(); return }
    if (!choices && !onFree) onChoose?.(null)
  }

  const textColor = dark ? 'var(--paper-50)' : 'var(--ink-900)'

  const boxStyle = dark
    ? {
        background: 'rgba(27,22,18,.82)',
        backdropFilter: 'blur(10px)',
        border: `2px solid ${resolvedAccent}44`,
        boxShadow: `0 6px 0 rgba(0,0,0,.4), 0 20px 40px rgba(0,0,0,.35)`,
      }
    : {
        border: '2.5px solid var(--ink-900)',
        boxShadow: '0 6px 0 var(--ink-900), 0 20px 40px rgba(27,22,18,.25)',
      }

  const portraitStyle = dark
    ? {
        background: 'rgba(0,0,0,.35)',
        border: `2px solid ${resolvedAccent}66`,
        boxShadow: 'none',
      }
    : {
        border: '2.5px solid var(--ink-900)',
        background: 'linear-gradient(180deg, var(--paper-50), var(--paper-200))',
        boxShadow: 'inset 0 0 0 3px var(--paper-50), 0 3px 0 var(--ink-900)',
      }

  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0,
      padding: '0 16px 18px',
      zIndex: 40, pointerEvents: 'none',
    }}>
      <div style={{ maxWidth: 920, margin: '0 auto', position: 'relative', pointerEvents: 'auto' }}>
        <NamePlate name={name} sub={nameSub} accent={resolvedAccent} />

        {onClose && (
          <button
            onClick={(e) => { e.stopPropagation(); onClose() }}
            aria-label="关闭对话"
            style={{
              all: 'unset', position: 'absolute', top: -14, right: -14,
              cursor: 'pointer', width: 32, height: 32, borderRadius: 99,
              background: 'var(--ink-900)', color: 'var(--paper-50)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, boxShadow: '0 3px 0 rgba(0,0,0,.3)', zIndex: 50,
            }}
          >×</button>
        )}

        <div
          className={dark ? 'no-select' : 'paper-bg no-select'}
          onClick={handleBoxClick}
          style={{
            position: 'relative',
            borderRadius: 14,
            padding: '18px 20px 16px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'stretch',
            gap: 16,
            cursor: !done ? 'pointer' : 'default',
            ...boxStyle,
          }}
        >
          {/* Portrait */}
          <div style={{
            flexShrink: 0, alignSelf: 'flex-start', width: 112, height: 122,
            borderRadius: 10, overflow: 'hidden',
            ...portraitStyle,
          }}>
            <CharPortrait name={speaker} style={{ width: '100%', height: '100%' }} />
          </div>

          {/* Text + choices + freeform */}
          <div style={{
            flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12,
            ...(onFree ? { maxHeight: 'calc(60vh - 80px)', overflowY: 'auto' } : {}),
          }}>
            <p style={{
              margin: 0, fontFamily: 'var(--font-serif)',
              fontSize: 17, lineHeight: 1.75, color: textColor,
              whiteSpace: 'pre-wrap', minHeight: 80,
            }}>
              {shown}
              {!done && <span style={{ opacity: 0.4 }}>█</span>}
              {done && busy && <span style={{ opacity: 0.5 }}> ···</span>}
            </p>

            {done && choices && choices.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {choices.map((c, i) => (
                  <ChoiceButton
                    key={c.action}
                    label={c.label}
                    index={i}
                    onClick={() => onChoose?.(c.action)}
                  />
                ))}
              </div>
            )}

            {done && !choices && !onFree && (
              <div style={{
                alignSelf: 'flex-end',
                fontSize: 13, color: dark ? 'rgba(255,255,255,.4)' : 'var(--ink-300)',
                fontFamily: 'var(--font-mono)',
                animation: 'blink 1s step-end infinite',
              }}>点击继续 ▼</div>
            )}

            {onFree && (
              <FreeformInput onSend={onFree} busy={busy} accent={resolvedAccent} />
            )}
          </div>
        </div>

        <style>{`
          @keyframes blink { 0%, 100% { opacity: 1 } 50% { opacity: 0 } }
          .rpg-choice {
            all: unset; display: flex; align-items: center; gap: 10;
            padding: 9px 14px;
            border: 1.5px solid var(--ink-900);
            border-radius: 8px;
            background: var(--paper-50);
            box-shadow: 0 3px 0 var(--ink-900);
            cursor: pointer;
            font-family: var(--font-serif);
            font-size: 15px;
            color: var(--ink-900);
            transition: transform .08s, box-shadow .08s;
          }
          .rpg-choice:hover { transform: translateY(-1px); box-shadow: 0 4px 0 var(--ink-900); }
          .rpg-choice:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--ink-900); }
          .rpg-choice-num {
            display: inline-flex; align-items: center; justify-content: center;
            width: 22px; height: 22px; border-radius: 99;
            background: var(--ink-900); color: var(--paper-50);
            font-size: 12px; flex-shrink: 0;
          }
          .rpg-choice-label { flex: 1; }
          .no-select { user-select: none; -webkit-user-select: none; }
        `}</style>
      </div>
    </div>
  )
}
