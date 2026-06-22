import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import NPC from '../components/scene/NPC'
import SceneTransition from '../components/scene/SceneTransition'
import RPGDialog from '../components/RPGDialog'
import { TEACHER_PINS, NIU_NPC, NIU_OPENING_LINES, TEACHER_SCENES } from '../lib/teacher-scenes'
import { useBgm } from '../lib/useBgm'
import { sendDifyMessage } from '../lib/dify-api'
import { extractRoleTag } from '../lib/role-tag'

/* ── 3题测评问卷 ── */
const NIU_INTERVIEW = [
  {
    text: '首先，你觉得自己更像哪种人？',
    choices: [
      { label: '对自然和科学充满好奇的探索者', score: 'nature' },
      { label: '热爱创意和艺术表达的创作者', score: 'art' },
      { label: '喜欢思考人和生命意义的思考者', score: 'life' },
      { label: '痴迷科技、游戏和未来的数字人', score: 'ai' },
    ],
  },
  {
    text: '平时最让你着迷的是什么？',
    choices: [
      { label: '大自然的规律和生命的奥秘', score: 'nature' },
      { label: '色彩、音乐和一切美的事物', score: 'art' },
      { label: '人际关系和内心世界', score: 'life' },
      { label: '代码、AI和数字科技', score: 'ai' },
    ],
  },
  {
    text: '最后一个！来这所学校，你最想做的事是？',
    choices: [
      { label: '用科学方法探索和理解世界', score: 'nature' },
      { label: '发现并表达自己独特的创造力', score: 'art' },
      { label: '找到成长的方向和生命的意义', score: 'life' },
      { label: '掌握未来的技术，走在时代前沿', score: 'ai' },
    ],
  },
]

const TEACHER_RESULT = {
  nature: {
    teacherId: 'nature',
    name: '自然老师',
    text: '你身上有强烈的探索欲和求知欲！\n\n自然实验室的自然老师最适合你——那里有显微镜、标本和无数个「为什么」等你来解答。',
  },
  art: {
    teacherId: 'art',
    name: '艺术老师',
    text: '你是一个充满创造力的人！\n\n艺术画廊的艺术老师正等着你——那里没有标准答案，只有无数种可能。',
  },
  life: {
    teacherId: 'life',
    name: '生命老师',
    text: '你有深刻的内省能力和对生命的敏感！\n\n生命花园的生命老师很适合你——一个安静、充满温度的地方，专门聊那些重要的问题。',
  },
  ai: {
    teacherId: 'ai',
    name: 'AI老师',
    text: '你是货真价实的数字原住民！\n\nAI实验室的AI老师最懂你——代码、机器人、还有关于未来的一切都在那里等你。',
  },
}

/* ── 本地计分（Dify fallback 用）── */
// Q1=1分  Q2=1分  Q3=2分，同分时取 Q3 答案决胜
const Q_WEIGHTS = [1, 1, 2]

function computeRecommendation(scores) {
  const points = { nature: 0, art: 0, life: 0, ai: 0 }
  scores.forEach((s, i) => { points[s] += Q_WEIGHTS[i] })
  const maxPts = Math.max(...Object.values(points))
  const tied = Object.entries(points).filter(([, v]) => v === maxPts).map(([k]) => k)
  // 同分 → Q3（最后一题）答案决胜
  return tied.length === 1 ? tied[0] : scores[scores.length - 1]
}

/* ── 把问卷答案拼成发给 Dify 的结构化消息 ── */
function buildInterviewMessage(answeredChoices, localRec) {
  const teacher = TEACHER_RESULT[localRec]
  const lines = answeredChoices.map((c, i) => `Q${i + 1}（${NIU_INTERVIEW[i].text.replace('？', '')}）：${c.label}`)
  return [
    '[问卷结果]',
    ...lines,
    '',
    `综合得分：${teacher.name}得分最高`,
    `请根据以上结果，用温暖自然的语气向用户介绍${teacher.name}，说明为什么${teacher.name}最适合他，激励他去探索。两三句话即可。`,
  ].join('\n')
}

/* ── TeacherPin ── */
function TeacherPin({ pin, highlighted, onClick }) {
  const scene = TEACHER_SCENES[pin.id]
  const emoji = pin.id === 'nature' ? '🌿' : pin.id === 'art' ? '🎨' : pin.id === 'life' ? '💚' : '🤖'
  return (
    <div
      onClick={onClick}
      style={{
        position: 'absolute',
        left: `${pin.x}%`, top: `${pin.y}%`,
        transform: 'translate(-50%, -50%)',
        cursor: 'pointer', zIndex: 20,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        animation: highlighted ? 'pin-highlight 0.8s ease-in-out infinite alternate' : 'none',
      }}
    >
      <div style={{
        width: 52, height: 52, borderRadius: '50% 50% 50% 0',
        transform: 'rotate(-45deg)',
        background: highlighted ? scene.accentColor : 'var(--ink-900)',
        border: `3px solid ${highlighted ? '#fff' : 'var(--paper-50)'}`,
        boxShadow: highlighted
          ? `0 0 0 4px ${scene.accentColor}66, 0 4px 12px rgba(0,0,0,.4)`
          : '0 4px 12px rgba(0,0,0,.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all .3s',
      }}>
        <span style={{ transform: 'rotate(45deg)', fontSize: 20 }}>{emoji}</span>
      </div>
      <div style={{
        background: 'var(--ink-900)', color: 'var(--paper-50)',
        padding: '3px 10px', borderRadius: 4,
        fontFamily: 'var(--font-serif)', fontSize: 13,
        boxShadow: '0 2px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap',
        border: highlighted ? `1.5px solid ${scene.accentColor}` : '1.5px solid transparent',
      }}>
        {pin.locationName}
      </div>
      <style>{`
        @keyframes pin-highlight {
          from { transform: translate(-50%, -50%) scale(1) }
          to   { transform: translate(-50%, -50%) scale(1.08) }
        }
      `}</style>
    </div>
  )
}

/* ── CampusMap ── */
export default function CampusMap() {
  const navigate = useNavigate()
  const [bgmMuted, toggleBgmMute] = useBgm('/assets/bgm/campus.mp3')

  // phase: 'map' | 'niu-intro' | 'niu-interview' | 'niu-result' | 'niu-chat' | 'transitioning'
  const [phase, setPhase] = useState('map')
  const [introLineIdx, setIntroLineIdx] = useState(0)

  // 问卷状态
  const [interviewStep, setInterviewStep] = useState(0)
  const [interviewScores, setInterviewScores] = useState([])     // ['nature','art',...]
  const [interviewChoices, setInterviewChoices] = useState([])   // [{label,score},...]
  const [recommendation, setRecommendation] = useState(null)

  // 自由/结果聊天状态（共用）
  const [niuChatText, setNiuChatText] = useState('')
  const [niuChatBusy, setNiuChatBusy] = useState(false)
  const niuConvId = useRef('')

  const [transitionTarget, setTransitionTarget] = useState(null)

  const currentIntroLine = NIU_OPENING_LINES[introLineIdx]

  /* ── 牛小福点击 ── */
  function handleNiuClick() {
    if (phase !== 'map') return
    setPhase('niu-intro')
    setIntroLineIdx(0)
  }

  /* ── 开场台词选择 ── */
  function handleIntroChoose(action) {
    if (action === 'start_chat') {
      setInterviewStep(0)
      setInterviewScores([])
      setInterviewChoices([])
      setPhase('niu-interview')
      return
    }
    if (action === 'dismiss') {
      setPhase('map')
      return
    }
    // null → 点击推进台词
    const next = introLineIdx + 1
    if (next < NIU_OPENING_LINES.length) setIntroLineIdx(next)
  }

  /* ── 问卷选择 ── */
  function handleInterviewChoose(score) {
    const newScores = [...interviewScores, score]
    const newChoices = [...interviewChoices, NIU_INTERVIEW[interviewStep].choices.find(c => c.score === score)]

    if (newScores.length < NIU_INTERVIEW.length) {
      setInterviewScores(newScores)
      setInterviewChoices(newChoices)
      setInterviewStep(interviewStep + 1)
      return
    }

    // 3题答完：先展示"思考中"5秒，再出结果
    const localRec = computeRecommendation(newScores)
    setInterviewScores(newScores)
    setInterviewChoices(newChoices)
    niuConvId.current = ''
    setNiuChatText('让我想想……')
    setNiuChatBusy(true)
    setPhase('niu-result')
    setTimeout(() => {
      setRecommendation(localRec)
      setNiuChatText(TEACHER_RESULT[localRec].text)
      setNiuChatBusy(false)
    }, 5000)
  }

  /* ── 结果页底部选择 ── */
  function handleResultChoose(action) {
    if (action === 'go') {
      goToTeacher(recommendation)
    } else {
      // 用户还想继续聊，保持 niu-chat phase 继续自由对话
      setPhase('niu-chat')
    }
  }

  /* ── 牛小福自由聊天 ── */
  async function handleNiuFreeChat(userMsg) {
    setNiuChatBusy(true)
    try {
      const { text: raw, conversationId } = await sendDifyMessage({
        agentName: '牛小福',
        message: userMsg,
        conversationId: niuConvId.current,
      })
      niuConvId.current = conversationId
      const { cleanText, role } = extractRoleTag(raw)
      setNiuChatText(cleanText)
      if (role) setRecommendation(findTeacherId(role))
    } catch (err) {
      setNiuChatText(`出错了：${err.message}`)
    } finally {
      setNiuChatBusy(false)
    }
  }

  function closeNiuChat() {
    setPhase('map')
    setNiuChatText('')
    niuConvId.current = ''
  }

  /* ── 导航 ── */
  function goToTeacher(pinId) {
    if (phase === 'transitioning') return
    setTransitionTarget(pinId)
    setPhase('transitioning')
    setTimeout(() => navigate(`/teacher/${pinId}`), 600)
  }

  function findTeacherId(agentName) {
    return Object.values(TEACHER_SCENES).find(s => s.agentName === agentName)?.id ?? null
  }

  /* ── 地图样式 ── */
  const MAP_W = 1376, MAP_H = 768
  const mapStyle = {
    position: 'absolute',
    width:  `min(100vw, calc(100vh * ${MAP_W} / ${MAP_H}))`,
    height: `min(100vh, calc(100vw * ${MAP_H} / ${MAP_W}))`,
    top: '50%', left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundImage: 'url(/assets/campus-map.jpg)',
    backgroundSize: '100% 100%',
  }

  const currentResult = recommendation ? TEACHER_RESULT[recommendation] : null
  const currentResultScene = currentResult ? TEACHER_SCENES[currentResult.teacherId] : null

  return (
    <div style={{
      position: 'relative', width: '100vw', height: '100vh',
      overflow: 'hidden', background: '#1a2b1a',
    }}>

      {/* 地图 */}
      <div style={{ position: 'absolute', ...mapStyle }}>
        {TEACHER_PINS.map(pin => (
          <TeacherPin
            key={pin.id}
            pin={pin}
            highlighted={currentResult?.teacherId === pin.id && (phase === 'niu-result' || phase === 'niu-chat')}
            onClick={() => goToTeacher(pin.id)}
          />
        ))}
        <NPC
          name={NIU_NPC.name}
          x={NIU_NPC.x}
          y={NIU_NPC.y}
          label="牛小福"
          prompt={phase === 'map' ? '点我说话' : undefined}
          badge={phase === 'map' ? '！' : null}
          onClick={handleNiuClick}
        />
      </div>

      {/* 推荐老师高亮横幅（在结果或聊天阶段显示） */}
      {currentResult && (phase === 'niu-result' || phase === 'niu-chat') && currentResultScene && (
        <div style={{
          position: 'absolute', top: 60, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--ink-900)', color: 'var(--paper-50)',
          padding: '10px 20px', borderRadius: 10,
          fontFamily: 'var(--font-serif)', fontSize: 15,
          boxShadow: '0 4px 0 rgba(0,0,0,.3)',
          display: 'flex', alignItems: 'center', gap: 14,
          zIndex: 60, border: `2px solid ${currentResultScene.accentColor}`,
        }}>
          <span>{currentResult.name}正在向你招手 ✨</span>
          <button
            onClick={() => goToTeacher(currentResult.teacherId)}
            style={{
              all: 'unset', cursor: 'pointer',
              padding: '5px 14px',
              background: currentResultScene.accentColor,
              borderRadius: 6, fontWeight: 600, fontSize: 14,
            }}
          >去找她</button>
          <button
            onClick={() => setPhase('map')}
            style={{ all: 'unset', cursor: 'pointer', color: 'var(--paper-300)', fontSize: 18, lineHeight: 1 }}
          >×</button>
        </div>
      )}

      {/* 开场台词 */}
      {phase === 'niu-intro' && currentIntroLine && (
        <RPGDialog
          speaker="niu"
          name="牛小福"
          text={currentIntroLine.text}
          choices={currentIntroLine.choices}
          onChoose={handleIntroChoose}
          accent="#ff8c69"
          onClose={() => setPhase('map')}
        />
      )}

      {/* 3题问卷 */}
      {phase === 'niu-interview' && (() => {
        const q = NIU_INTERVIEW[interviewStep]
        return (
          <RPGDialog
            key={interviewStep}
            speaker="niu"
            name={`牛小福  ${interviewStep + 1} / ${NIU_INTERVIEW.length}`}
            text={q.text}
            choices={q.choices.map(c => ({ label: c.label, action: c.score }))}
            onChoose={handleInterviewChoose}
            accent="#ff8c69"
            onClose={() => setPhase('map')}
          />
        )
      })()}

      {/* 测评结果（Dify 生成文字 + 两个操作按钮） */}
      {phase === 'niu-result' && (
        <RPGDialog
          key="niu-result"
          speaker="niu"
          name="牛小福 · 测评结果"
          text={niuChatText}
          busy={niuChatBusy}
          choices={!niuChatBusy && currentResult ? [
            { label: `去找${currentResult.name}！`, action: 'go' },
            { label: '继续和牛小福聊聊', action: 'chat' },
          ] : null}
          onChoose={handleResultChoose}
          dark
          accent="#ff8c69"
          onClose={() => setPhase('map')}
        />
      )}

      {/* 自由聊天 */}
      {phase === 'niu-chat' && (
        <RPGDialog
          speaker="niu"
          name="牛小福"
          text={niuChatText}
          choices={null}
          onFree={handleNiuFreeChat}
          busy={niuChatBusy}
          dark
          accent="#ff8c69"
          onClose={closeNiuChat}
        />
      )}

      {/* 静音按钮 */}
      <button
        onClick={toggleBgmMute}
        title={bgmMuted ? '开启音乐' : '关闭音乐'}
        style={{
          position: 'absolute', top: 14, right: 16, zIndex: 80,
          all: 'unset', cursor: 'pointer',
          width: 38, height: 38,
          background: 'rgba(0,0,0,.5)',
          border: '1.5px solid rgba(255,255,255,.25)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
          transition: 'background .2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,.75)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,.5)'}
      >
        {bgmMuted ? '🔇' : '🔊'}
      </button>

      <SceneTransition show={phase === 'transitioning'} />
    </div>
  )
}
