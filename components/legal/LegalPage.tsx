import Link from 'next/link'

// 소개·개인정보처리방침·이용약관·연락처 공용 틀(2026-11-30).
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <article style={{ maxWidth: 760, margin: '0 auto', padding: '24px 20px 64px' }}>
      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
        <Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>뉴스저울</Link> › {title}
      </div>
      <h1 style={{ fontSize: 'clamp(26px,4vw,36px)', fontWeight: 800, lineHeight: 1.3, color: 'var(--text)', marginBottom: 8 }}>{title}</h1>
      {updated && <p style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 28 }}>시행·최종 수정일 {updated}</p>}
      <div className="nj-legal">{children}</div>
    </article>
  )
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 style={{ fontSize: 19, fontWeight: 800, color: 'var(--text)', margin: '32px 0 10px', lineHeight: 1.4 }}>{children}</h2>
}

export function P({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 15.5, color: 'var(--text)', lineHeight: 1.85, marginBottom: 12 }}>{children}</p>
}

export function UL({ items }: { items: React.ReactNode[] }) {
  return (
    <ul style={{ paddingLeft: 20, margin: '0 0 12px', fontSize: 15.5, color: 'var(--text)', lineHeight: 1.85 }}>
      {items.map((it, i) => <li key={i} style={{ marginBottom: 4 }}>{it}</li>)}
    </ul>
  )
}
