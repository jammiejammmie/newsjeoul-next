import Link from 'next/link'

const FOOTER_LINKS = [
  { href: '/about', label: '소개·편집 원칙' },
  { href: '/contact', label: '연락처' },
  { href: '/privacy', label: '개인정보처리방침' },
  { href: '/terms', label: '이용약관' },
]

export default function Footer() {
  return (
    <footer style={{ padding: '56px 32px 72px', borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text)' }}>⚖ 뉴스저울</div>
        <div style={{ fontSize: 12.5, color: 'var(--muted-aa)' }}>문제를 풀고, 필요한 선택을 돕습니다.</div>
        <nav aria-label="사이트 정보" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', fontSize: 13 }}>
          {FOOTER_LINKS.map((l) => (
            <Link key={l.href} href={l.href} style={{ color: 'var(--text2)', textDecoration: 'none' }}>{l.label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
