export const TEACHER_SCENES = {
  nature: {
    id: 'nature',
    locationName: '自然实验室',
    agentName: '自然老师',
    accentColor: '#4caf50',
    bgStyle: { backgroundImage: 'url(/assets/teachers/nature-bg.png)', backgroundSize: 'cover', backgroundPosition: 'center' },
    bgm: '/assets/bgm/nature-teacher.ogg',
    spriteRight: '30%',
    spriteBottom: 'calc(120px + 20vh)',
    characterName: 'nature-teacher',
    introLines: [
      { text: '推开厚重的木门，一股青草与泥土的气息扑面而来。', choices: null },
      { text: '墙上挂满了各种植物标本和星图，显微镜在桌上静静等候。', choices: null },
      {
        text: '这里是自然实验室——一个专门探索「为什么」的地方。',
        choices: [{ label: '和自然老师聊聊', action: 'start_chat' }],
      },
    ],
  },
  art: {
    id: 'art',
    locationName: '艺术画廊',
    agentName: '艺术老师',
    accentColor: '#ff9800',
    bgStyle: { backgroundImage: 'url(/assets/teachers/art-bg.png)', backgroundSize: 'cover', backgroundPosition: 'center' },
    bgm: '/assets/bgm/art-teacher.mp3',
    spriteRight: '70%',
    spriteBottom: '-320px',
    spriteHeight: 720,
    spriteMaxWidth: 720,
    characterName: 'art-teacher',
    introLines: [
      { text: '走廊尽头，一扇半开的门透出暖橙色的光。', choices: null },
      { text: '里面摆满了画架、颜料和奇怪的装置，角落里有把旧吉他。', choices: null },
      {
        text: '这里没有标准答案，只有无数种可能。',
        choices: [{ label: '和艺术老师聊聊', action: 'start_chat' }],
      },
    ],
  },
  life: {
    id: 'life',
    locationName: '生命花园',
    agentName: '生命老师',
    accentColor: '#26c6da',
    bgStyle: { backgroundImage: 'url(/assets/teachers/life-bg.png)', backgroundSize: 'cover', backgroundPosition: 'center' },
    bgm: '/assets/bgm/life-teacher.mp3',
    spriteRight: '5%',
    spriteHeight: 480,
    spriteMaxWidth: 600,
    characterName: 'life-teacher',
    presetChats: [
      {
        // 优先匹配：如何/怎么 开头的问法
        keywords: ['如何', '怎么', '方法', '步骤', '进入', '练习'],
        response: '最简单的入口是专注于呼吸。找个安静的地方，把全部注意力放在一次完整的呼吸上——吸气时感受气息进入，呼气时感受身体轻轻放松。如果思绪飘走了，轻轻把它带回来，不必责怪自己。哪怕只做三次这样的呼吸，你已经在练习正念了。做完之后，留意一下——你的心有没有比刚才安静了一点点？',
      },
      {
        // 兜底：包含"正念"的其他问法（定义类）
        keywords: ['什么是', '是什么', '定义', '含义', '正念'],
        response: '正念（mindfulness），是将注意力有目的地带回「当下」的能力——不回溯过去，不担忧未来，只是清醒地感受此刻正在发生的一切。研究发现，正念练习能减轻焦虑和压力，甚至改善身体健康。你有没有某个瞬间，感觉整个人突然安静下来了？那种感觉，其实就很接近正念了。如果你想知道怎么主动进入这种状态，可以继续问我。',
      },
    ],
    introLines: [
      { text: '这里不像教室，更像一个安静的庭院。', choices: null },
      { text: '绿植环绕，中间摆着几把椅子和一张低矮的茶几。', choices: null },
      {
        text: '生命老师说：「成长没有标准答案，但每个问题都值得好好想想。」',
        choices: [{ label: '和生命老师聊聊', action: 'start_chat' }],
      },
    ],
  },
  ai: {
    id: 'ai',
    locationName: 'AI实验室',
    agentName: 'AI老师',
    accentColor: '#7c4dff',
    bgStyle: { backgroundImage: 'url(/assets/teachers/ai-bg.png)', backgroundSize: 'cover', backgroundPosition: 'center' },
    bgm: '/assets/bgm/ai-teacher.ogg',
    spriteHeight: 480,
    characterName: 'ai-teacher',
    introLines: [
      { text: '进门的瞬间，四面屏幕同时亮起，数字光芒扫过你的脸。', choices: null },
      { text: '这是AI实验室——机器人、代码、算法，还有关于未来的一切。', choices: null },
      {
        text: '「欢迎来到真正属于你们这代人的地方。」',
        choices: [{ label: '和AI老师聊聊', action: 'start_chat' }],
      },
    ],
  },
}

export const TEACHER_PINS = [
  { id: 'nature', locationName: '自然实验室', x: 14.2, y: 13 },
  { id: 'art',    locationName: '艺术画廊',   x: 56.3, y: 16 },
  { id: 'life',   locationName: '生命花园',   x: 25.5, y: 76 },
  { id: 'ai',     locationName: 'AI实验室',   x: 69,   y: 72 },
]

export const NIU_NPC = { name: 'niu', x: 40, y: 83 }

export const NIU_OPENING_LINES = [
  { text: '嗨！我是牛小福 🐮', choices: null },
  { text: '这所学校有点特别——没有考试，但有很多好玩的东西等着你发现。', choices: null },
  {
    text: '先回答我3个小问题，我帮你找最适合你的老师！或者直接去探索也行。',
    choices: [
      { label: '好，开始回答问题！', action: 'start_chat' },
      { label: '直接去探索', action: 'dismiss' },
    ],
  },
]
