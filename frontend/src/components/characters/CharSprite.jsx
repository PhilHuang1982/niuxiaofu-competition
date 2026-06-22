const SPRITE_MAP = {
  niu:              '/assets/characters/niu-sprite.png',
  'nature-teacher': '/assets/teachers/nature-teacher.png',
  'art-teacher':    '/assets/teachers/art-teacher.png',
  'life-teacher':   '/assets/teachers/life-teacher.png',
  'ai-teacher':     '/assets/teachers/ai-teacher.png',
}

export function CharSprite({ name, className = '', style }) {
  const src = SPRITE_MAP[name]
  if (!src) return null
  return (
    <img
      src={src}
      alt={name}
      className={className}
      draggable={false}
      style={{ display: 'block', objectFit: 'contain', ...style }}
    />
  )
}
