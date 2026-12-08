import { hubPenName } from '@/lib/editors'
import AffiliatePanel from '@/components/editorial/AffiliatePanel'
import { searchEntryPlacement } from '@/lib/affiliate-placements'
import { COUPANG_DISCLOSURE } from '@/lib/affiliate-products'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import '@/components/editorial/editorial.css'
import '../hub.css'
import {
  getHubConfig, getHubMeta, getHubNews, getHubTopics, HUB_SLUGS,
  resolveHubConfig, getDbHubSlugs, getHubDocuments, hubDocHref, findAffiliateSlot,
} from '@/lib/hubs'
import type { HubDocument } from '@/lib/hubs'
import type { HubConfig, HubGuide } from '@/lib/hubs/types'

const BASE = 'https://newsjeoul.co.kr'

// 뉴스는 계속 들어오지만 허브 본문은 자주 바뀌지 않는다. 30분 ISR로 신선도와 부하를 맞춘다.
export const revalidate = 1800

// URL에 날짜·연도를 넣지 않는다(설계서 §6.1) — /hub/{slug} 고정.
// 연도가 붙으면 해마다 새 URL이 되어 누적 링크·색인 자산이 리셋된다.
// 레지스트리 허브 + 자동 생성 허브를 함께 프리렌더한다. 빌드 후에 생성된 허브는
// dynamicParams(기본 true)로 요청 시 렌더되고 ISR로 캐시된다 — 새 허브가 배포를 기다리지 않는다.
export async function generateStaticParams() {
  const dbSlugs = await getDbHubSlugs()
  return [...HUB_SLUGS, ...dbSlugs].map((slug) => ({ slug }))
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}
function fmtShort(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, '0')}`
}
function timeAgo(iso: string | null | undefined) {
  if (!iso) return ''
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (!Number.isFinite(mins) || mins < 0) return ''
  if (mins < 60) return `${mins}분 전`
  const h = Math.round(mins / 60)
  if (h < 24) return `${h}시간 전`
  const d = Math.round(h / 24)
  return d === 1 ? '어제' : `${d}일 전`
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const resolved = await resolveHubConfig(slug)
  if (!resolved) return {}
  const hub = resolved.hub
  const url = `${BASE}/hub/${hub.slug}`
  const title = `${hub.title} — 가격·사용법·오류 해결 총정리 | 뉴스저울`
  return {
    title,
    description: hub.definition,
    alternates: { canonical: url },
    openGraph: {
      title, description: hub.definition, url, siteName: '뉴스저울', locale: 'ko_KR', type: 'website',
      images: [{ url: `${BASE}/og?type=weight&title=${encodeURIComponent(hub.title)}`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description: hub.definition },
  }
}

/** 에버그린 4포맷 한 칸 */
function EvergreenBlock({ label, items }: { label: string; items: HubGuide[] }) {
  return (
    <div className="nj-hub-card nj-hub-guide-card">
      <h3>{label}</h3>
      {items.map((g) => {
        const inner = (
          <>
            {g.title}
            {g.badge && (
              <span className="nj-hub-guide-badge">{g.badge}</span>
            )}
            {g.updatedAt && (
              <span className="nj-hub-guide-date"> · {fmtShort(g.updatedAt)} 갱신</span>
            )}
          </>
        )
        // href가 없으면 링크로 만들지 않는다 — 아직 쓰지 않은 문서로 보내면 404가 쌓이고
        // 색인 품질이 떨어진다(설계서 §10.3 방어선).
        return g.href
          ? <Link key={g.title} href={g.href} className="nj-hub-guide-entry">{inner}</Link>
          : <span key={g.title} className="nj-hub-guide-entry">{inner}</span>
      })}
    </div>
  )
}

export default async function HubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const resolved = await resolveHubConfig(slug)
  if (!resolved) notFound()
  const hub = resolved.hub

  const [meta, news, topics, docs] = await Promise.all([
    getHubMeta(hub),
    getHubNews(hub, 6),
    getHubTopics(hub, 4),
    // 에버그린 문서 — 제목만 있던 항목이 실제 문서로 연결된다.
    getHubDocuments(hub.slug),
  ])

  const trend = hub.trend
  const maxTrend = trend ? Math.max(...trend.points.map((p) => p.value)) : 0
  const slots = hub.affiliate.allowed ? hub.affiliate.slots : []
  const placement = searchEntryPlacement(`/hub/${slug}`)
  const hasLiveAffiliate = placement
    ? placement.slots.some((id) => findAffiliateSlot(id)?.entry.targetUrl)
    : slots.some((slot) => slot.targetUrl)

  // ── 구조화 데이터 (설계서 §10.5: 허브 = Product/FAQPage, 저자 = Person) ──
  const personSchema = {
    '@type': 'Person',
    '@id': `${BASE}/hub/${hub.slug}#editor`,
    name: hub.editor.name,
    // 2026-11-30: 필명 — 직함(jobTitle) 대신 «편집부 필명»으로 밝힌다(lib/editors.ts).
    url: hubPenName(hub.editor.name) ? `${BASE}/editors#${hubPenName(hub.editor.name)!.id}` : `${BASE}/editors`,
    description: `뉴스저울 편집부의 필명 · ${hub.editor.beat} 담당`,
    worksFor: { '@type': 'Organization', name: '뉴스저울 편집부', url: `${BASE}/about` },
  }
  // kind별로 스키마 타입이 갈린다(설계서 §10.5). 제도를 Product로 내보내면 잘못된 선언이 된다.
  //   product → Product / car → Car / policy → GovernmentService / program → SoftwareApplication
  const SCHEMA_TYPE: Record<string, string> = {
    product: 'Product', car: 'Car', policy: 'GovernmentService', program: 'SoftwareApplication',
  }
  const entitySchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': hub.schema.collection ? 'CollectionPage' : (SCHEMA_TYPE[hub.kind] ?? 'Product'),
    '@id': `${BASE}/hub/${hub.slug}#entity`,
    name: hub.title,
    description: hub.definition,
    category: hub.category,
    url: `${BASE}/hub/${hub.slug}`,
    // image는 Product류 스키마의 권장 필드다(Search Console "판매자 목록 — image 필드 누락").
    // 실제 제품 사진을 보유하지 않으므로 이 허브의 대표 이미지(OG 카드)를 쓴다 —
    // 우리가 실제로 발행하는 이미지이고, 페이지 메타데이터가 쓰는 것과 같은 URL이다.
    image: `${BASE}/og?type=weight&title=${encodeURIComponent(hub.title)}`,
    additionalProperty: hub.specs.map((s) => ({ '@type': 'PropertyValue', name: s.label, value: s.value })),
    ...(hub.schema.brand ? { brand: { '@type': 'Brand', name: hub.schema.brand } } : {}),
    ...(hub.schema.releaseDate ? { releaseDate: hub.schema.releaseDate } : {}),
    ...(hub.schema.provider ? { provider: { '@type': 'GovernmentOrganization', name: hub.schema.provider } } : {}),
    ...(hub.schema.applicationCategory ? { applicationCategory: hub.schema.applicationCategory } : {}),
    ...(hub.schema.operatingSystem ? { operatingSystem: hub.schema.operatingSystem } : {}),
    // Historical reference prices do not establish a current offer or stock status.
    // No Offer is emitted until a dated, verified seller feed is available.

  }
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE}/hub/${hub.slug}#faq`,
    mainEntity: hub.faq.map((f) => ({
      '@type': 'Question', name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  // dateModified 정확성은 설계서 §10.5가 명시한 요건이다 — hubs 테이블 값을 그대로 쓴다.
  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${BASE}/hub/${hub.slug}`,
    name: hub.title,
    description: hub.definition,
    datePublished: meta.createdAt,
    dateModified: meta.updatedAt,
    author: personSchema,
    // 2026-08-07 Search Console "탐색경로(심각) — item 필드 누락" 수정.
    //
    // 이전에는 hub.breadcrumb(['신제품·가전','모바일'])를 중간 항목으로 넣으면서 item을 주지
    // 않았다. 그 분류는 허브 전용 표기라 대응하는 페이지가 없다 — 실측으로 /category/신제품·가전,
    // /category/모바일, /category/신차 모두 404다. 그래서 URL을 붙이는 대신 항목을 뺐다.
    // 없는 URL을 지어 붙이면 경고는 사라져도 404를 구조화 데이터로 선언하게 된다.
    // 화면의 시각적 breadcrumb는 분류를 그대로 보여준다(아래 렌더링부) — 표시와 선언은 별개다.
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: BASE },
        { '@type': 'ListItem', position: 2, name: hub.title, item: `${BASE}/hub/${hub.slug}` },
      ],
    },
  }

  const guideGroups = (['howto', 'troubleshoot', 'compare', 'buying'] as const).map((format) => {
    const { label, items } = hub.evergreen[format]
    const entries = items.map((item) => ({
      ...item,
      // 실제 문서로 연결되는 주소가 있을 때만 링크한다.
      href: item.href ?? (item.slug && docs.some((doc) => doc.slug === item.slug)
        ? `${BASE}/hub/${hub.slug}/${item.slug}`
        : hubDocHref(hub.slug, docs, item.title)),
    }))
    const additional = docs
      .filter((doc) => doc.format === format && !items.some((item) => item.slug === doc.slug || item.title === doc.title))
      .map((doc) => ({
        title: doc.title, href: `${BASE}/hub/${hub.slug}/${doc.slug}`, updatedAt: doc.updatedAt.slice(0, 10),
      }))
    return { format, label, entries: [...entries, ...additional] }
  }).filter(({ entries }) => entries.length > 0)

  // 해당 콘텐츠가 있는 섹션만 목차에서 연결한다.
  const TOC = [
    ...(guideGroups.length ? [{ id: 'guides', label: '가이드' }] : []),
    { id: 'news', label: '최신 소식' },
    ...(trend ? [{ id: 'trend', label: trend.title }] : []),
    ...(hub.tools?.length ? [{ id: 'tools', label: '계산기' }] : []),
    { id: 'specs', label: hub.specsTitle },
    { id: 'timeline', label: '타임라인' },
    { id: 'faq', label: '자주 묻는 질문' },
  ]

  return (
    <div className="nj-hub nj-home-content nj-hub-landing">
      <div className="nj-home-wrap">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(entitySchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />

        <nav className="nj-hub-breadcrumb" aria-label="현재 위치">
          <Link href="/">홈</Link>
          {hub.breadcrumb.map((b) => (
            <span key={b}><span aria-hidden="true">› </span>{b}</span>
          ))}
          <span aria-current="page"><span aria-hidden="true">› </span>{hub.title}</span>
        </nav>

        <header className="nj-hub-heading">
          <h1>{hub.title}</h1>
          <div className="nj-hub-update">
            <time dateTime={meta.updatedAt}>최종 갱신 {fmtDate(meta.updatedAt)}</time>
            <span>최초 작성 {fmtDate(meta.createdAt)}</span>
            <span>갱신 {meta.updateCount}회</span>
          </div>
          <p className="nj-hub-summary">{hub.definition}</p>
          {hasLiveAffiliate && <p className="nj-hub-disclosure">{COUPANG_DISCLOSURE}</p>}
        </header>

        {hub.stats.length > 0 && (
          <section id="compare" className="nj-hub-overview" aria-labelledby="hub-overview">
            <h2 id="hub-overview">핵심 정보</h2>
            <table className="nj-hub-table" aria-labelledby="hub-overview">
              <thead><tr><th scope="col">항목</th><th scope="col">내용</th></tr></thead>
              <tbody>
                {hub.stats.map((s) => (
                  <tr key={s.label}>
                    <th scope="row">{s.label}</th>
                    <td>
                      <strong className={s.emphasis ? 'nj-hub-highlight' : undefined}>{s.value}</strong>
                      {s.note && <span className="nj-hub-stat-note">{s.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="nj-hub-tracking">{hub.trackingNote}</p>
          </section>
        )}

        <section className="nj-hub-verdict" aria-labelledby="hub-verdict">
          <h2 id="hub-verdict">에디터 판단</h2>
          <p>{hub.verdict}</p>
          <p className="nj-hub-byline">{hub.editor.name} 에디터</p>
        </section>

        <nav className="nj-hub-toc" aria-label="목차">
          <h2>목차</h2>
          <ol>
            {TOC.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.label}</a></li>)}
          </ol>
        </nav>

        <div className="nj-hub-sections">
          {guideGroups.length > 0 && (
            <section id="guides">
              <div className="nj-hub-h2">
                <h2>분석해 정리한 가이드 <span className="sub">공식 자료·사용자 리포트 종합 · 계속 갱신</span></h2>
              </div>
              <div className="nj-hub-guide-grid">
                {guideGroups.map(({ format, label, entries }) => (
                  <EvergreenBlock key={format} label={label} items={entries} />
                ))}
              </div>
            </section>
          )}


          {/* 최신 소식 — articles 실연동 */}
          <section id="news" style={{ scrollMarginTop: 12 }}>
            <div className="nj-hub-h2">
              <h2>최신 소식 <span className="sub">이 제품 관련 보도 {news.length}건</span></h2>
            </div>
            {news.length === 0 ? (
              <p style={{ margin: 0, font: '400 13.5px/1.7 Pretendard', color: 'var(--body2)' }}>
                아직 수집된 관련 보도가 없습니다. 기사가 들어오면 이 자리에 자동으로 채워집니다.
              </p>
            ) : (
              news.map((n, i) => (
                <a
                  key={n.id}
                  href={n.url || undefined}
                  target={n.url ? '_blank' : undefined}
                  rel={n.url ? 'noopener nofollow' : undefined}
                  className="nj-hub-news"
                >
                  <span style={{ font: `${i === 0 ? '700 16px' : '600 14.5px'}/1.45 Pretendard` }}>{n.title}</span>
                  <span className="nj-hub-news-source">
                    {n.source ? `${n.source} · ` : ''}{timeAgo(n.publishedAt)}
                  </span>
                </a>
              ))
            )}
            {topics.length > 0 && (
              <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ font: '700 11px/1 Pretendard', color: 'var(--mute)' }}>관련 이슈</span>
                {topics.map((t: any) => (
                  <Link key={t.slug} href={`/topic/${t.slug}`} className="nj-hub-tag">{t.name}</Link>
                ))}
              </div>
            )}
          </section>

          {/* 수치 추이(있는 허브만) */}
          {trend && (
            <section id="trend" style={{ scrollMarginTop: 12 }}>
              <div className="nj-hub-h2">
                <h2>{trend.title} <span className="sub">{trend.label}</span></h2>
                {trend.cadence && <span className="sub">{trend.cadence}</span>}
              </div>
              <div className="nj-hub-bars">
                {trend.points.map((p, i) => {
                  const last = i === trend.points.length - 1
                  return (
                    <div className="nj-hub-bar-col" key={p.date}>
                      <span style={{ font: '700 11px/1 Pretendard', color: last ? 'var(--hot)' : 'var(--mute)' }}>{p.value}{trend.unit}</span>
                      <div className={`nj-hub-bar${last ? ' is-last' : ''}`} style={{ height: Math.round((p.value / maxTrend) * 96) }} />
                    </div>
                  )
                })}
              </div>
              <div style={{ display: 'flex', gap: 10, padding: '6px 0 0' }}>
                {trend.points.map((p, i) => {
                  const last = i === trend.points.length - 1
                  return (
                    <span key={p.date} style={{ flex: 1, textAlign: 'center', font: `${last ? 700 : 500} 11px/1 Pretendard`, color: last ? 'var(--ink)' : 'var(--mute2)' }}>
                      {fmtShort(p.date)}
                    </span>
                  )
                })}
              </div>
            </section>
          )}

          {/* 계산기·도구 — 설정에 선언된 허브만 렌더된다(§4.1-3).
              허브가 늘어도 템플릿은 그대로 두고 config에 tools만 추가하면 된다. */}
          {hub.tools?.length ? (
            <section id="tools" style={{ scrollMarginTop: 12 }}>
              <div className="nj-hub-h2"><h2>계산기 <span className="sub">입력값으로 직접 계산</span></h2></div>
              <div className="nj-hub-tools">
                {hub.tools.map((tool) => (
                  <Link key={tool.href} href={tool.href}
                    className="nj-hub-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <b style={{ font: '800 14px/1.4 Pretendard' }}>{tool.title}</b>
                      <span style={{ font: '800 12px/1 Pretendard', color: 'var(--hot)' }}>→</span>
                    </div>
                    <p style={{ margin: '5px 0 0', font: '500 12.5px/1.6 Pretendard', color: 'var(--mute)' }}>{tool.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* 스펙 */}
          <section id="specs" style={{ scrollMarginTop: 12 }}>
            <div className="nj-hub-h2"><h2 id="hub-specs-title">{hub.specsTitle} <span className="sub">공식 자료 기준</span></h2></div>
            <table className="nj-hub-table" aria-labelledby="hub-specs-title">
              <tbody>
                {hub.specs.map((s) => (
                  <tr key={s.label}><th scope="row">{s.label}</th><td>{s.value}</td></tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* 타임라인 */}
          <section id="timeline" style={{ scrollMarginTop: 12 }}>
            <div className="nj-hub-h2"><h2>{hub.timelineTitle} <span className="sub">기록된 변화</span></h2></div>
            {hub.timeline.map((t) => (
              <div key={t.date} style={{ display: 'grid', gridTemplateColumns: '88px 1fr', gap: 12, font: '400 13.5px/1.6 Pretendard', padding: '7px 0', borderBottom: '1px dotted var(--line)' }}>
                <b style={{ fontWeight: 700 }}>{fmtShort(t.date)}</b>
                <span>{t.text}</span>
              </div>
            ))}
          </section>

          {/* FAQ */}
          <section id="faq" style={{ scrollMarginTop: 12 }}>
            <div className="nj-hub-h2"><h2>자주 묻는 질문 <span className="sub">검색으로 들어온 질문을 모아 답합니다</span></h2></div>
            {hub.faq.map((f, i) => (
              <div key={f.q} style={{ padding: '11px 0', borderBottom: i < hub.faq.length - 1 ? '1px solid var(--line2)' : 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <h3>{f.q}</h3>
                <span style={{ font: '400 13.5px/1.65 Pretendard', color: 'var(--body)' }}>{f.a}</span>
              </div>
            ))}
          </section>
        </div>

        <aside className="nj-hub-resources" aria-label="담당 에디터와 관련 링크">
          {/* 담당 에디터 */}
          <div className="nj-hub-card" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <span style={{ font: '700 11px/1 Pretendard', color: 'var(--mute)', letterSpacing: '.06em' }}>이 페이지를 담당합니다</span>
            {/* '{이름} — {분야} 데이터 분석 에디터' 한 줄. 연차(years) 표기는 2026-08-10 폐지 —
                검증할 수 없는 경력 주장이라 신뢰 신호가 아니라 리스크였다. */}
            <span style={{ font: '500 12.5px/1.45 Pretendard', color: 'var(--mute)' }}>
              <b style={{ font: '700 14.5px/1.45 Pretendard', color: 'var(--ink)' }}>{hub.editor.name}</b>
              {' — '}{hub.editor.beat} 담당 · <a href="/editors" style={{ color: 'var(--mute)' }}>편집부 필명</a>
            </span>
            <span style={{ font: '400 12.5px/1.6 Pretendard', color: 'var(--body)' }}>{hub.editor.statement}</span>
            <div style={{ display: 'flex', gap: 14, font: '500 11.5px/1 Pretendard', color: 'var(--mute)' }}>
              {hub.editor.hubCount != null && <span>담당 허브 {hub.editor.hubCount}개</span>}
            </div>
          </div>

          {/* 지금 사기 — 쿠팡 파트너스 (/go/{slot}).
              링크 금지 카테고리(§8.3 신차·정책)는 슬롯 자체가 없고, 대신 왜 없는지를 밝힌다.
              설계서 §6.3-2와 같은 원리다: "링크 없는 섹션의 존재가 신뢰의 증거"다. */}
          {placement ? (
            <AffiliatePanel placement={placement} showDisclosure={false} titleHeading="h3" />
          ) : hub.affiliate.allowed ? (
            <div>
              <div className="nj-hub-rail-h" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h3>가격·구성 확인</h3>
                <span style={{ font: '500 10px/1 Pretendard', color: 'var(--mute)' }}>광고</span>
              </div>
              <div className="nj-hub-buy-grid">
                {slots.map((a) => {
                  const inner = (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ font: '600 12px/1.3 Pretendard' }}>{a.label}</span>
                      <b className={a.targetUrl ? 'nj-hub-buy-cta' : 'nj-hub-guide-date'}>
                        {a.targetUrl ? '판매가·구성 확인 →' : '링크 준비 중'}
                      </b>
                    </div>
                  )
                  // 제휴 링크는 rel="sponsored nofollow" 필수(§8.1 — 누락 시 페널티 사유).
                  // targetUrl이 없는 슬롯은 링크로 만들지 않는다(빈 목적지로 보내지 않는다).
                  return a.targetUrl ? (
                    <a key={a.slot} href={`/go/${a.slot}`} rel="sponsored nofollow" target="_blank" className="nj-hub-card nj-hub-buy-link">
                      {inner}
                    </a>
                  ) : (
                    <div key={a.slot} className="nj-hub-card" style={{ padding: '8px 9px', opacity: 0.6 }}>{inner}</div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="nj-hub-rail-h">제휴 링크 없음</div>
              <p style={{ margin: 0, font: '400 12px/1.65 Pretendard', color: 'var(--body2)' }}>{hub.affiliate.reason}</p>
            </div>
          )}

          {/* 함께 보는 허브 */}
          <div>
            <div className="nj-hub-rail-h">함께 보는 허브</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {hub.related.map((r, i) => {
                const exists = HUB_SLUGS.includes(r.slug)
                const row = (
                  <>
                    <span style={{ font: '600 13px/1.4 Pretendard', color: exists ? 'var(--ink)' : 'var(--mute)' }}>{r.title}</span>
                    <span style={{ font: '500 11px/1 Pretendard', color: 'var(--mute2)' }}>
                      {exists ? `가이드 ${r.guideCount ?? 0}` : '준비 중'}
                    </span>
                  </>
                )
                const style: React.CSSProperties = {
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                  padding: '6px 0', borderBottom: i < hub.related.length - 1 ? '1px dotted var(--line)' : 'none',
                }
                // 아직 만들지 않은 허브로는 링크하지 않는다 — 404를 쌓지 않는다.
                return exists
                  ? <Link key={r.slug} href={`/hub/${r.slug}`} style={style}>{row}</Link>
                  : <div key={r.slug} style={style}>{row}</div>
              })}
            </div>
          </div>

          {/* 태그 */}
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {hub.tags.map((t) => (
              <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="nj-hub-tag">#{t}</Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
