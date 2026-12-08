import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { EDITORIAL_DOCUMENTS } from '@/lib/hubs/editorial'
import { DISCOVERY_ROUTES, DISCOVERY_CARDS } from '@/lib/hubs/editorial/discoveries'
import '../../components/editorial/editorial.css'
import './list.css'

export const metadata: Metadata = {
  title: '신박한 발견 — 신기함 다음의 구매 판단 | 뉴스저울',
  description: '눈길을 끄는 제품의 작동 조건, 국내 사용 가능 여부, 추가 비용과 안 사도 되는 경우까지 확인합니다.',
  alternates: { canonical: 'https://newsjeoul.co.kr/discoveries' },
}

export default function Discoveries() {
  const entries = Object.entries(EDITORIAL_DOCUMENTS)
    .flatMap(([hub, docs]) => docs.map(doc => ({ ...doc, href: `/hub/${hub}/${doc.slug}` })))
    .filter(doc => DISCOVERY_ROUTES.includes(doc.href))

  return (
    <div className="nj-home-wrap nj-home-content nj-list">
      <nav className="nj-list-crumb" aria-label="현재 위치">
        <Link href="/">홈</Link><span aria-hidden="true">›</span><span aria-current="page">신박한 발견</span>
      </nav>

      <header className="nj-list-header">
        <h1><span aria-hidden="true">🔎</span> 신박한 발견</h1>
        <p className="nj-list-lead">눈길을 끈 제품이 내게도 필요할까요? 작동 원리와 실제로 쓸 조건, 추가 지출을 공식 자료로 확인합니다.</p>
        <p className="nj-home-disclosure">뉴스저울의 일부 가이드에는 쿠팡 파트너스 링크가 있으며, 이를 통해 구매하면 일정액의 수수료를 받습니다.</p>
      </header>

      <nav className="nj-list-toc" aria-label="목차">
        <ol>
          <li><a href="#discovery-summary">가이드별 핵심</a></li>
          <li><a href="#discovery-guides">발견 가이드</a></li>
        </ol>
      </nav>

      <section className="nj-list-section" id="discovery-summary" aria-labelledby="discovery-summary-title">
        <h2 id="discovery-summary-title">가이드별 핵심</h2>
        <table className="nj-list-table">
          <thead><tr><th scope="col">가이드</th><th scope="col">확인할 조건</th></tr></thead>
          <tbody>
            {entries.map(doc => (
              <tr key={doc.href}>
                <th scope="row"><Link href={doc.href}>{doc.title}</Link></th>
                <td>{doc.lead}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="nj-list-section" id="discovery-guides" aria-labelledby="discovery-guides-title">
        <h2 id="discovery-guides-title">발견 가이드 <span>{entries.length}개</span></h2>
        <ul className="nj-list-grid">
          {entries.map(doc => {
            const card = DISCOVERY_CARDS[doc.href]
            return (
              <li key={doc.href}>
                <Link href={doc.href} className="nj-home-guide nj-list-card">
                  <div className="nj-home-guide-art nj-list-art">
                    <Image
                      src={card.src}
                      alt={card.alt}
                      fill
                      sizes="(max-width: 760px) 50vw, 360px"
                      unoptimized
                    />
                  </div>
                  <div className="nj-home-guide-copy">
                    <span className="nj-home-guide-format">{card.label}</span>
                    <h3>{doc.title}</h3>
                    <p>{doc.lead}</p>
                    <span className="nj-list-card-link" aria-hidden="true">조건과 비용 확인 →</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
