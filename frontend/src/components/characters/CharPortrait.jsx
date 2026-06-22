const PORTRAIT_MAP = {
  niu:              '/assets/characters/niu-sprite.png',
  'nature-teacher': '/assets/teachers/nature-teacher.png',
  'art-teacher':    '/assets/teachers/art-teacher.png',
  'life-teacher':   '/assets/teachers/life-teacher.png',
  'ai-teacher':     '/assets/teachers/ai-teacher.png',
}

// contain = 完整显示不裁切；cover = 填满裁切（默认）
const PORTRAIT_FIT = {
  'life-teacher': 'contain',
}

// 人物在图像中偏离中心时用 transform 修正（配合父元素 overflow:hidden 裁右侧空白）
const PORTRAIT_TRANSFORM = {
  'life-teacher': 'translateX(27%) translateY(10%)',
}

export function CharPortrait({ name, className = '', style }) {
  const src = PORTRAIT_MAP[name]
  if (!src) return null
  return (
    <img
      src={src}
      alt={name}
      className={className}
      draggable={false}
      style={{
        width: '100%', height: '100%',
        objectFit: PORTRAIT_FIT[name] ?? 'cover',
        objectPosition: 'top center',
        display: 'block',
        transform: PORTRAIT_TRANSFORM[name],
        ...style,
      }}
    />
  )
}
