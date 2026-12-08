import { hubPenName, penNameSchema } from '@/lib/editors'
import { EDITORIAL_ORG_SCHEMA, PUBLISHER_SCHEMA } from '@/lib/site-info'
import ArticleInlineVisual from '@/components/editorial/ArticleInlineVisual'
import QuickChoice from '@/components/editorial/QuickChoice'
import { QUICK_CHOICES } from '@/lib/hubs/editorial/quick-choices'
import ArticleVisual, { ArticleDecisionVisual } from '@/components/editorial/ArticleVisual'
import AffiliatePanel from '@/components/editorial/AffiliatePanel'
import { InlineProducts, PickTable, RelatedGuides, DataTable, BlockFigures, Toc } from '@/components/editorial/InlineProducts'
import AffiliateFrame from '@/components/editorial/AffiliateFrame'
import ArticleText from '@/components/editorial/ArticleText'
import { COUPANG_DISCLOSURE } from '@/lib/affiliate-products'
import { searchEntryPlacement } from '@/lib/affiliate-placements'
import { editorialSlots } from '@/lib/hubs/editorial'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import '../../hub.css'
import '../../doc-v2.css'
import { splitTerm } from '@/lib/hubs/editorial/doc-design'
import { findAffiliateSlot, resolveHubConfig, getHubDocument, getHubDocuments } from '@/lib/hubs'
import type { HubAffiliateSlot } from '@/lib/hubs'

const BASE = 'https://newsjeoul.co.kr'

// 문서는 허브보다 덜 바뀐다. 1시간 ISR.
export const revalidate = 3600

// 문서는 계속 생성되므로 목록을 고정하지 않는다. 요청 시 렌더 후 ISR로 캐시된다 —
// 문서 하나가 늘 때마다 재배포를 기다리면 자동 생성의 의미가 없다.
export async function generateStaticParams() {
  return []
}

const FORMAT_LABEL: Record<string, string> = {
  howto: '사용법', troubleshoot: '문제 해결', compare: '비교', buying: '준비',
}

// FAQ는 별도 컬럼 없이 마지막 블록으로 저장된다(generate-hub-documents-background.js 참고).
// 이 제목과 'Q. / A.' 형식이 두 파일 사이의 계약이다 — 한쪽만 바꾸면 FAQ가 그냥 본문으로 렌더되고
// 구조화 데이터가 조용히 빈다. 파싱에 실패하면 블록을 본문으로 되돌려 렌더하므로 화면은 깨지지 않는다.
const FAQ_HEADING = '자주 묻는 질문'

type Faq = { q: string; a: string }

function parseFaqBlock(content: string): Faq[] {
  const out: Faq[] = []
  for (const chunk of content.split(/\n{2,}/)) {
    const m = chunk.match(/^\s*Q\.\s*([\s\S]+?)\n\s*A\.\s*([\s\S]+)$/)
    if (m) out.push({ q: m[1].trim(), a: m[2].trim() })
  }
  return out
}

/** 본문 블록과 FAQ를 가른다. FAQ 블록이 없거나 형식이 깨졌으면 전부 본문으로 둔다. */
function splitFaq<B extends { heading: string; content: string }>(blocks: B[]) {
  const idx = blocks.findIndex((b) => b.heading.trim() === FAQ_HEADING)
  if (idx < 0) return { body: blocks, faq: [] as Faq[] }
  const faq = parseFaqBlock(blocks[idx].content)
  if (faq.length < 2) return { body: blocks, faq: [] as Faq[] }
  return { body: blocks.filter((_, i) => i !== idx), faq }
}

/**
 * 문서 유형에 맞는 제휴 슬롯을 고른다.
 *
 * 유형별로 독자의 처지가 다르다는 것이 유일한 판단 기준이다:
 *  · howto·troubleshoot → 이미 기기를 가지고 쓰다가 막힌 사람이다. 본체 링크는 팔 대상이
 *    아니므로 아예 내보내지 않고, 실제로 필요한 케이스·필름·충전기만 보여준다.
 *  · compare·buying     → 아직 사지 않고 고르는 중이다. 본체를 앞에 세우고 액세서리를 뒤에 붙인다.
 *
 * targetUrl이 없는 슬롯은 여기서 먼저 걸러낸다 — 허브 페이지는 "링크 준비 중"을 회색으로
 * 보여주지만(그 자리가 채워질 자리임을 알리는 의미가 있다), 문서 하단은 본문을 다 읽은 뒤
 * 붙는 자리라 빈 항목이 늘어서면 잡음일 뿐이다.
 *
 * kind가 없는 슬롯(DB 자동 생성 허브의 config)은 액세서리로 본다. device로 치면 howto·
 * troubleshoot 문서에서 조용히 사라지는데, 링크가 사라지는 쪽이 잘못 놓이는 쪽보다 나쁘다.
 */
function pickSlots(format: string, slots: HubAffiliateSlot[]): HubAffiliateSlot[] {
  const live = slots.filter((s) => s.targetUrl)
  const accessory = live.filter((s) => s.kind !== 'device')
  if (format === 'howto' || format === 'troubleshoot') return accessory
  return [...live.filter((s) => s.kind === 'device'), ...accessory]
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string; doc: string }> }
): Promise<Metadata> {
  const { slug, doc } = await params
  const [resolved, document] = await Promise.all([resolveHubConfig(slug), getHubDocument(slug, doc)])
  if (!resolved || !document) return {}
  const url = `${BASE}/hub/${slug}/${doc}`
  const desc = document.lead || `${resolved.hub.title} — ${document.title}`
  return {
    title: `${document.title} | ${resolved.hub.title} | 뉴스저울`,
    description: desc,
    keywords: document.tags ?? resolved.hub.tags,
    alternates: { canonical: url },
    openGraph: {
      title: document.title, description: desc, url, siteName: '뉴스저울', locale: 'ko_KR', type: 'article',
      images: [{ url: `${BASE}/og?type=weight&title=${encodeURIComponent(document.title)}`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: document.title, description: desc },
  }
}

// 에버그린 가이드 문서 — 허브의 4포맷 항목이 여기로 연결된다.
// 설계서 §3.3의 에버그린 문서가 실제 페이지로 존재하게 만드는 라우트다.
export default async function HubDocPage(
  { params }: { params: Promise<{ slug: string; doc: string }> }
) {
  const { slug, doc } = await params
  const [resolved, document] = await Promise.all([resolveHubConfig(slug), getHubDocument(slug, doc)])
  if (!resolved || !document) notFound()
  const hub = resolved.hub

  // 같은 허브의 다른 문서 — 문서에서 문서로 이어지게 한다(막다른 페이지를 만들지 않는다).
  const siblings = (await getHubDocuments(slug))
    .filter((d) => d.slug !== doc)
    .slice(0, 6)

  // 링크 금지 허브(§8.3 신차·정책)는 슬롯 자체가 없으므로 섹션이 통째로 빠진다.
  const affiliateSlots = hub.affiliate.allowed ? (document.affiliateSlotIds ? editorialSlots(document, hub.affiliate.slots) : pickSlots(document.format, hub.affiliate.slots)) : []

  const path = `/hub/${slug}/${document.slug}`
  const choices = QUICK_CHOICES[path]
  const placement = !hub.affiliate.allowed ? null : choices
    ? { slots: choices.slots ?? affiliateSlots.map(s => s.slot), context: choices.adContext ?? '선택한 조건에 맞춰 상품명·옵션·구성품을 확인하세요.' }
    : searchEntryPlacement(path)

  // This full buying guide presents product cards only after the selection and cost sections.
  const deferredShopping = (slug === 'humidifier' && document.slug === 'winter-type-cleaning-running-cost')
    || (slug === 'galaxy-z-fold8' && document.slug === '45w-charger-pps-cable')
    || (slug === 'galaxy-z-flip8' && document.slug === 'screen-film-warning')
    || (slug === 'robot-vacuum-2026' && document.slug === 'consumable-model-code-check')
  const { body: bodyBlocks, faq } = splitFaq(document.blocks)
  const hasLiveSlot = (slot: string) => Boolean(findAffiliateSlot(slot)?.entry.targetUrl)
  const hasAffiliate = hub.affiliate.allowed && (
    (placement ? placement.slots.some(hasLiveSlot) : affiliateSlots.length > 0)
    || bodyBlocks.some((block) => block.products?.some(({ slot }) => hasLiveSlot(slot)))
    || choices?.rows.some(({ href }) => href.startsWith('/go/') && hasLiveSlot(href.slice(4)))
  )
  const disclosure = hasAffiliate && <p className="affiliate-disclosure">{COUPANG_DISCLOSURE}</p>

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      // FAQ가 있을 때만 FAQPage를 넣는다. 질문이 없는데 빈 mainEntity를 내보내면
      // Search Console이 "유효하지 않은 항목"으로 잡는다(2026-08-08 Product/Offer 건과 같은 부류).
      ...(faq.length
        ? [{
            '@type': 'FAQPage',
            '@id': `${BASE}/hub/${slug}/${doc}#faq`,
            mainEntity: faq.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }]
        : []),
      {
        '@type': 'Article',
        '@id': `${BASE}/hub/${slug}/${doc}`,
        headline: document.title,
        description: document.lead || undefined,
        dateModified: document.updatedAt,
        isPartOf: { '@type': 'WebPage', '@id': `${BASE}/hub/${slug}`, name: hub.title },
        author: hubPenName(hub.editor.name) ? penNameSchema(hub.editor.name, hubPenName(hub.editor.name)!.id) : EDITORIAL_ORG_SCHEMA,
        publisher: PUBLISHER_SCHEMA,
        image: [`${BASE}/og?type=topic&title=${encodeURIComponent(document.title)}`],
        datePublished: document.updatedAt,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: BASE },
          { '@type': 'ListItem', position: 2, name: hub.title, item: `${BASE}/hub/${slug}` },
          { '@type': 'ListItem', position: 3, name: document.title, item: `${BASE}/hub/${slug}/${doc}` },
        ],
      },
    ],
  }

  // 가이드 글 디자인(DEC-044): 스타일은 app/hub/doc-v2.css 한 곳.
  return (
    <div className="nj-hub nj-doc-v2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <AffiliateFrame placement={deferredShopping ? null : placement} fallback={deferredShopping ? [] : affiliateSlots}>
      <div className="d2-wrap">
        <nav className="d2-crumb">
          <Link href="/">홈</Link> <span style={{ opacity: .5 }}>›</span>{' '}
          <Link href={`/hub/${slug}`}>{hub.title}</Link> <span style={{ opacity: .5 }}>›</span>{' '}
          {FORMAT_LABEL[document.format] || '가이드'}
        </nav>

        <h1 className="d2-h1">
          {document.title}
        </h1>

        {document.lead && (
          <p className="d2-lead">{document.lead}</p>
        )}
        {!document.toc && !choices && disclosure}

        {/* 2026-11-30(사용자 지적): 작성자 줄은 «필명 · 갱신일»만. «AI 도구로 정리»·«편집부 필명» 문구는 화면에서 뺀다 —
            필명·AI 도구 사용 고지는 /editors 한 곳(이름 링크)과 화면 밖 구조 데이터에 둔다. */}
        {/* 작성자 줄: 가운뎃점으로 이은 메타 대신 이름과 날짜를 따로 둔다. */}
        <div className="d2-byline">
          {hubPenName(hub.editor.name)
            ? <a href={`/editors#${hubPenName(hub.editor.name)!.id}`}>{hub.editor.name}</a>
            : <span>뉴스저울 편집부</span>}
          <time dateTime={document.updatedAt}>{new Date(document.updatedAt).toLocaleDateString('ko-KR', {timeZone:'Asia/Seoul'})} 갱신</time>
        </div>

        {choices && <QuickChoice guide={choices} />}
        {!document.toc && choices && disclosure}
        <ArticleVisual path={path} />
        {/* 요약 카드(답)를 먼저, 실사 그림은 옆(PC)·아래(모바일). 첫 화면 그림은 우선 불러온다(LCP). */}
        {(document.toc || document.hero) && (
          <div className={`d2-lede${document.toc && document.hero ? '' : ' d2-lede-single'}`}>
            {document.toc && <ArticleDecisionVisual path={path} />}
            {document.hero && <BlockFigures items={[document.hero]} priority />}
          </div>
        )}
        {document.toc && disclosure}
        {document.toc && <Toc items={[...bodyBlocks.map((b, i) => ({ id: `sec-${i}`, label: b.heading })), ...(faq.length ? [{ id: 'sec-faq', label: FAQ_HEADING }] : []), ...(document.relatedGuides?.length ? [{ id: 'sec-related', label: '함께 보면 좋은 가이드' }] : [])]} />}
        <article id="article-details" className="d2-article">
          {bodyBlocks.map((b, i) => (
            <section key={i}>
              <h2 id={`sec-${i}`} className="d2-h2">{b.heading}</h2>
              {b.content.split(/\n{2,}/).map((para, j) => {
                // 모델이 '- '로 시작하는 목록을 쓰는 경우가 많다. 그대로 흘리면 한 줄로 붙어버린다.
                const lines = para.split('\n')
                const isList = lines.every((l) => l.trim().startsWith('-') || !l.trim())
                if (isList) {
                  return (
                    <ul key={j} className="d2-ul">
                      {lines.filter((l) => l.trim()).map((l, k) => {
                        const text = l.replace(/^\s*-\s*/, '')
                        const t = splitTerm(text)
                        return (
                          <li key={k} className="d2-li">
                            {t ? <><strong className="d2-term">{t.term}</strong> <ArticleText text={t.rest} /></> : <ArticleText text={text} />}
                          </li>
                        )
                      })}
                    </ul>
                  )
                }
                return (
                  <p key={j} className="d2-p"><ArticleText text={para} /></p>
                )
              })}
              {b.figures?.length ? <BlockFigures items={b.figures} /> : null}
              {b.table && <DataTable caption={b.table.caption} head={b.table.head} rows={b.table.rows} />}
              {b.pickTable && <PickTable caption={b.pickTable.caption} rows={b.pickTable.rows} />}
              {hub.affiliate.allowed && b.products?.length ? <InlineProducts items={b.products} /> : null}
              <ArticleInlineVisual path={path} index={i} />
              {i === 2 && !document.toc && <ArticleDecisionVisual path={path} />}
              {(deferredShopping ? i === bodyBlocks.length - 1 : i === 1 && bodyBlocks.length >= 4) && <AffiliatePanel placement={placement} fallback={affiliateSlots} title="관련 상품 가격·옵션 비교" position="middle" showDisclosure={false} />}
            </section>
          ))}
        </article>

        {/* FAQ — 본문 뒤, 근거 앞. 질문 그대로 검색해 들어온 사람에게는 이 자리가 본문이다.
            <details>로 두면 접힌 답이 크롤러에 보이지 않을 수 있어 항상 펼쳐진 마크업으로 둔다. */}
        {faq.length > 0 && (
          <section id="sec-faq" className="d2-faq">
            <h2 className="d2-faq-h">
              {FAQ_HEADING}
            </h2>
            <div className="d2-faq-list">
              {faq.map((f, i) => (
                <div key={i} className="d2-faq-item">
                  <h3 className="d2-faq-q">{f.q}</h3>
                  <p className="d2-faq-a">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {document.relatedGuides?.length ? <RelatedGuides items={document.relatedGuides} /> : null}

        {document.tags?.length ? <nav aria-label="글 관련 키워드" className="d2-tags">{document.tags.map(tag => <span key={tag} className="d2-tag">#{tag}</span>)}</nav> : null}

        {/* 2026-11-30(사용자 지적): 글 끝 «근거와 확인처» 칸을 두지 않는다. 출처는 숫자 문장 안 기관명·판단표 아래 한 줄로만.
            sourceNote 데이터는 남겨 두되 화면에 그리지 않는다(사블_품질기준_공통.md «근거 칸 문구 규칙»). */}

        {choices ? <QuickChoice guide={choices} summary /> : !deferredShopping && <AffiliatePanel placement={placement} fallback={affiliateSlots} showDisclosure={false} />}

        <div className="d2-back">
          <Link href={`/hub/${slug}`}>
            ← {hub.title} 허브로 돌아가기
          </Link>
        </div>

        {siblings.length > 0 && (
          <section className="d2-sib">
            <div className="d2-sib-h">
              이 허브의 다른 가이드
            </div>
            <div className="d2-sib-list">
              {siblings.map((d) => (
                <Link key={d.slug} href={`/hub/${slug}/${d.slug}`}
                  className="d2-sib-a">
                  <span className="d2-sib-k">
                    {FORMAT_LABEL[d.format] || '가이드'}
                  </span>
                  {d.title}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      </AffiliateFrame>
    </div>
  )
}
