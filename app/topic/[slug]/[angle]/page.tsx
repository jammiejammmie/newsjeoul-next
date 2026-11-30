import type { Metadata } from 'next'
import { topicRobots } from '@/lib/seo/topic-index'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { getTopicBySlug, getTopicStories } from '@/lib/topics'
import { generateArticleSchema } from '@/lib/schema/article'
import { generateBreadcrumbSchema } from '@/lib/schema/breadcrumb'
import { generateFaqSchema } from '@/lib/schema/faq'
import { stripPersonaSentences } from '@/lib/editorial/strip-persona'
import { EDITORIAL_NAME } from '@/lib/site-info'
import { getEditorsByIds } from '@/lib/editors'
import EditorAvatar from '@/components/EditorAvatar'

export const revalidate = 600
// app/topic/[slug]/page.tsx와 동일한 이유로 추가 — generateStaticParams 없이는 Netlify에서
// revalidate가 무시되고 완전 SSR로 동작한다(2026-07-30 실측).
export async function generateStaticParams() {
  return []
}
const BASE = 'https://newsjeoul.co.kr'

// 내부링크 최소 3개 보장(PM 지시 2026-07-19) — 형제 앵글이 적거나 없어도 관련 Topic으로 채운다.
async function getRelatedTopicsForLink(topicId: string) {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  const { data } = await supabase
    .from('topic_relations')
    .select('source_topic_id, target_topic_id, source:topics!topic_relations_source_topic_id_fkey(slug,name), target:topics!topic_relations_target_topic_id_fkey(slug,name)')
    .or(`source_topic_id.eq.${topicId},target_topic_id.eq.${topicId}`)
    .order('strength_score', { ascending: false })
    .limit(4)
  return (data || [])
    .map((row: any) => (row.source_topic_id === topicId ? row.target : row.source))
    .filter(Boolean)
}

// 문단 사이 빈 줄로 구분된 본문을 <p> 목록으로 변환 — 메인 Topic 페이지의 렌더링 관례와 통일.
function renderBody(body: string) {
  return body.split(/\n\s*\n/).filter(Boolean).map((para, i) => (
    <p key={i} style={{ fontSize: 16.5, color: 'var(--text)', lineHeight: 1.9, marginBottom: 20 }}>{para.trim()}</p>
  ))
}

/**
 * 렌더링에 반드시 필요한 필드. 하나라도 없으면 페이지를 그릴 수 없다 —
 * label은 .toUpperCase()로, body는 .split()으로 바로 쓰이기 때문이다.
 */
function isRenderable(d: any): boolean {
  return Boolean(d?.angle && typeof d.label === 'string' && typeof d.body === 'string' && d.title)
}

async function getDraft(slug: string, angle: string) {
  const topic = await getTopicBySlug(slug)
  if (!topic) return null
  const drafts: any[] = topic.ai_context?.expansion_drafts || []
  const draft = drafts.find((d) => d.angle === angle)
  // 2026-08-10: 필드가 빈 draft에서 500이 나고 있었다(실측 —
  // /topic/lee-brazil-visit-economic-cooperation/compare). 크롤러에게 500은 "나중에 다시 와라"라
  // 계속 재시도하게 만들고 사이트 신뢰도까지 깎는다. 그릴 수 없는 draft는 404로 처리한다.
  if (!isRenderable(draft)) return null
  // 2026-11-30: 가상 필자 1인칭 문장 제거(운영 데이터는 그대로, 화면에서만) — lib/editorial/strip-persona.ts
  const clean = {
    ...draft,
    lead: stripPersonaSentences(draft.lead),
    body: stripPersonaSentences(draft.body),
    qa: Array.isArray(draft.qa) ? draft.qa.map((q: any) => ({ ...q, answer: stripPersonaSentences(q.answer) })).filter((q: any) => q.answer) : draft.qa,
  }
  // 형제 링크도 같은 이유로 그릴 수 있는 것만 남긴다 — 죽은 링크를 만들지 않는다.
  return { topic, draft: clean, siblings: drafts.filter((d) => d.angle !== angle && isRenderable(d)) }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; angle: string }> }): Promise<Metadata> {
  const { slug, angle } = await params
  const found = await getDraft(slug, angle)
  if (!found) return { title: '뉴스저울', robots: { index: false, follow: false } }
  const { topic, draft } = found
  const title = `${draft.title} — 뉴스저울`
  const desc = draft.lead || topic.summary || ''
  const url = `${BASE}/topic/${slug}/${angle}`
  return {
    title,
    description: desc,
    alternates: { canonical: url },
    // 2026-11-30: 클릭 난 이슈 글만 색인(lib/seo/topic-index.ts · DEC-041). 나머지는 noindex,follow.
    robots: topicRobots(`/topic/${slug}/${angle}`),
    openGraph: { type: 'article', title: draft.title, description: desc, url, images: [{ url: `${BASE}/og?type=topic&title=${encodeURIComponent(draft.title)}`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: draft.title, description: desc },
  }
}

export default async function ExpansionDraftPage({ params }: { params: Promise<{ slug: string; angle: string }> }) {
  const { slug, angle } = await params
  const found = await getDraft(slug, angle)
  if (!found) notFound()
  const { topic, draft, siblings } = found
  // 형제 앵글이 2개 미만이면 관련 Topic으로 채워 항상 3개 이상 내부링크를 보장한다.
  const [relatedTopics, stories] = await Promise.all([
    siblings.length < 2 ? getRelatedTopicsForLink(topic.id) : Promise.resolve([]),
    getTopicStories(topic.id, 12),
  ])
  // 원문 출처(2026-11-30) — 원 Topic의 근거 보도 원문 링크, 같은 주소는 한 번만.
  const sourceLinks = Array.from(new Map(
    stories.filter((s: any) => s.rep?.url).map((s: any) => [s.rep.url, { title: s.title, url: s.rep.url, outlet: s.rep.source_name, date: s.published_at }])
  ).values()).slice(0, 6) as { title: string; url: string; outlet?: string; date?: string }[]

  const [pen] = await getEditorsByIds([draft.editor?.id]).catch(() => [])
  const jsonLd = generateArticleSchema({
    penName: pen ? { name: pen.name, id: `ed-${pen.id}` } : null,
    headline: draft.title,
    description: draft.lead || topic.summary,
    dateModified: draft.generated_at,
    url: `${BASE}/topic/${slug}/${angle}`,
  })
  const breadcrumbLd = generateBreadcrumbSchema([
    { name: '뉴스저울', url: BASE },
    { name: topic.name, url: `${BASE}/topic/${topic.slug}` },
    { name: draft.label, url: `${BASE}/topic/${topic.slug}/${angle}` },
  ])
  // FAQ 앵글이고 구조화된 qa가 있을 때만 FAQPage 스키마 추가(PM 지시 2026-07-22 "FAQPage 가능한 경우 적용")
  const faqLd = draft.angle === 'faq' && Array.isArray(draft.qa) && draft.qa.length > 0
    ? generateFaqSchema(draft.qa)
    : null

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 16px' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}

      <div style={{ padding: '16px 0 0', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' }}>
        <Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>뉴스저울</Link>
        <span>›</span>
        <Link href={`/topic/${topic.slug}`} style={{ color: 'var(--muted)', textDecoration: 'none' }}>{topic.name}</Link>
        <span>›</span>
        <span>{draft.label}</span>
      </div>

      <div style={{ padding: '20px 0 36px' }}>
        {draft.display_keywords?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginBottom: 16 }}>
            {draft.display_keywords.slice(0, 4).map((kw: string, i: number) => (
              <span key={kw} style={{ fontSize: i === 0 ? 'clamp(18px,2.8vw,24px)' : 16, fontWeight: 800, color: i === 0 ? 'var(--accent)' : 'var(--text)' }}>{kw}</span>
            ))}
          </div>
        )}
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 14 }}>
          {draft.label.toUpperCase()}
        </div>
        <h1 style={{ fontSize: 'clamp(24px,3.6vw,36px)', fontWeight: 800, lineHeight: 1.28, marginBottom: 18 }}>{draft.title}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--muted)', marginBottom: 14, flexWrap: 'wrap' }}>
          {pen && (
            <Link href={`/editors#ed-${pen.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text2)', textDecoration: 'none', fontWeight: 700 }}>
              <EditorAvatar name={pen.name} color={pen.color} size={22} />{pen.name}<span style={{ fontWeight: 500, color: 'var(--muted)' }}>(필명)</span>
            </Link>
          )}
          <span>{EDITORIAL_NAME} · 국내 보도를 AI 도구로 정리 · <Link href="/editors" style={{ color: 'var(--muted)' }}>필명 안내</Link></span>
        </div>
        <p style={{ fontSize: 18, fontWeight: 500, color: 'var(--text)', lineHeight: 1.9, marginBottom: 24 }}>{draft.lead}</p>
        {renderBody(draft.body)}

        {/* FAQPage 구조화 데이터와 실제로 일치하는 화면상 Q&A(숨김 데이터만 있는 것 방지) */}
        {faqLd && (
          <div style={{ marginTop: 28 }}>
            {draft.qa.map((item: { question: string; answer: string }, i: number) => (
              <div key={i} style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Q. {item.question}</div>
                <div style={{ fontSize: 15, color: 'var(--text2)', lineHeight: 1.8 }}>A. {item.answer}</div>
              </div>
            ))}
          </div>
        )}

        {sourceLinks.length > 0 && (
          <section style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 10, textTransform: 'uppercase' }}>원문 출처</h2>
            <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sourceLinks.map((src) => (
                <li key={src.url} style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text2)' }}>
                  <a href={src.url} target="_blank" rel="noopener nofollow" style={{ color: 'var(--link)' }}>{src.title}</a>
                  {(src.outlet || src.date) && (
                    <span style={{ color: 'var(--muted)' }}> — {[src.outlet, src.date ? new Date(src.date).toLocaleDateString('ko-KR') : null].filter(Boolean).join(' · ')}</span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 내부링크 — 원 Topic 및 다른 앵글로 연결(탐험 경로) */}
        <div style={{ marginTop: 36, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 12, textTransform: 'uppercase' }}>더 읽어보기</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link href={`/topic/${topic.slug}`} style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)', textDecoration: 'none' }}>
              → {topic.name} 전체 보기
            </Link>
            {siblings.map((s: any) => (
              <Link key={s.angle} href={`/topic/${topic.slug}/${s.angle}`} style={{ fontSize: 14, color: 'var(--text)', textDecoration: 'none' }}>
                → {s.title}
              </Link>
            ))}
            {relatedTopics.map((t: any) => (
              <Link key={t.slug} href={`/topic/${t.slug}`} style={{ fontSize: 14, color: 'var(--text)', textDecoration: 'none' }}>
                → {t.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
