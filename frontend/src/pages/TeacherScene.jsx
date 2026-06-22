import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { TEACHER_SCENES } from '../lib/teacher-scenes'
import RPGDialog from '../components/RPGDialog'
import { CharSprite } from '../components/characters/CharSprite'
import { useBgm } from '../lib/useBgm'
import { sendDifyMessage } from '../lib/dify-api'

export default function TeacherScene() {
  const { teacherId } = useParams()
  const navigate = useNavigate()
  const scene = TEACHER_SCENES[teacherId]

  const [lineIdx, setLineIdx] = useState(0)
  const [phase, setPhase] = useState('intro') // 'intro' | 'chat'

  // Chat phase state
  const [chatText, setChatText] = useState('')
  const [chatBusy, setChatBusy] = useState(false)
  const convId = useRef('')

  const [bgmMuted, toggleBgmMute] = useBgm(scene?.bgm ?? null)

  if (!scene) {
    return (
      <div style={{ padding: 40, color: '#fff', fontFamily: 'var(--font-serif)' }}>
        未知场景: {teacherId}
        <button onClick={() => navigate('/campus')} style={{ marginLeft: 16 }}>返回地图</button>
      </div>
    )
  }

  const currentLine = scene.introLines[lineIdx]

  function enterChat() {
    convId.current = ''
    setChatText('有什么想和我聊聊的吗？')
    setPhase('chat')
  }

  function handleChoose(action) {
    if (action === 'start_chat') {
      enterChat()
      return
    }
    const next = lineIdx + 1
    if (next < scene.introLines.length) {
      setLineIdx(next)
    } else {
      enterChat()
    }
  }

  async function handleFreeChat(userMsg) {
    setChatBusy(true)
    // 优先命中预设回复（无需 Dify）
    const preset = scene.presetChats?.find(p =>
      p.keywords.some(k => userMsg.includes(k))
    )
    if (preset) {
      await new Promise(r => setTimeout(r, 1800))
      setChatText(preset.response)
      setChatBusy(false)
      return
    }
    try {
      const { text, conversationId } = await sendDifyMessage({
        agentName: scene.agentName,
        message: userMsg,
        conversationId: convId.current,
      })
      convId.current = conversationId
      setChatText(text)
    } catch {
      setChatText('网络开了个小差，稍等一下再试试吧～')
    } finally {
      setChatBusy(false)
    }
  }

  function exitChat() {
    setPhase('intro')
    setLineIdx(0)
    setChatText('')
    convId.current = ''
  }

  return (
    <div
      style={{
        position: 'relative', width: '100vw', height: '100vh',
        overflow: 'hidden', ...scene.bgStyle,
      }}
    >
      {/* Back button */}
      <button
        onClick={() => navigate('/campus')}
        style={{
          position: 'absolute', top: 16, left: 16, zIndex: 50,
          all: 'unset', cursor: 'pointer',
          padding: '6px 14px',
          background: 'rgba(0,0,0,.45)',
          border: '1.5px solid rgba(255,255,255,.25)',
          borderRadius: 8,
          color: '#fff',
          fontFamily: 'var(--font-serif)',
          fontSize: 14,
        }}
      >← 返回地图</button>

      {/* BGM toggle */}
      <button
        onClick={toggleBgmMute}
        title={bgmMuted ? '开启音乐' : '关闭音乐'}
        style={{
          position: 'absolute', top: 16, left: 130, zIndex: 50,
          all: 'unset', cursor: 'pointer',
          width: 36, height: 36,
          background: 'rgba(0,0,0,.5)',
          border: '1.5px solid rgba(255,255,255,.25)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, transition: 'background .2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,.75)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,.5)'}
      >
        {bgmMuted ? '🔇' : '🔊'}
      </button>

      {/* Teacher sprite */}
      <div style={{
        position: 'absolute',
        right: scene.spriteRight ?? '10%',
        bottom: scene.spriteBottom ?? 120,
        filter: 'drop-shadow(0 8px 32px rgba(0,0,0,.55))',
      }}>
        <CharSprite
          name={scene.characterName}
          style={{ height: scene.spriteHeight ?? 320, width: 'auto', display: 'block', maxWidth: scene.spriteMaxWidth ?? 500 }}
        />
      </div>

      {/* Location title */}
      <div style={{
        position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
        fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '0.15em',
        color: '#fff',
        textShadow: '0 2px 8px rgba(0,0,0,.6)',
        borderBottom: `2px solid ${scene.accentColor}`,
        paddingBottom: 4,
      }}>
        {scene.locationName}
      </div>

      {/* Intro dialog */}
      {phase === 'intro' && currentLine && (
        <RPGDialog
          speaker={scene.characterName}
          name={scene.agentName}
          text={currentLine.text}
          choices={currentLine.choices}
          onChoose={handleChoose}
          accent={scene.accentColor}
        />
      )}

      {/* Chat dialog — same RPGDialog layout, dark semi-transparent, with freeform input */}
      {phase === 'chat' && (
        <RPGDialog
          speaker={scene.characterName}
          name={scene.agentName}
          text={chatText}
          choices={null}
          onFree={handleFreeChat}
          busy={chatBusy}
          dark
          accent={scene.accentColor}
          onClose={exitChat}
        />
      )}
    </div>
  )
}
