// 필명 에디터 이니셜 아바타(2026-11-30). 실존 인물로 오해받지 않게 사진을 쓰지 않는다.
export default function EditorAvatar({ name, color = '#8A8F98', size = 40 }: { name: string; color?: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size, height: size, borderRadius: '50%', background: color, color: '#fff',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        fontWeight: 800, fontSize: Math.round(size * 0.42), lineHeight: 1,
      }}
    >
      {name.slice(0, 1)}
    </span>
  )
}
