import { mergeEditorialSitemap } from '@/lib/hubs/editorial'
import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import { ROUTABLE_CONTENT_TYPES } from '@/lib/content-types'
import { ALL_HUBS } from '@/lib/hubs'
import { TOOL_ROUTES } from '@/lib/tools'
import { filterIndexableEntities } from '@/lib/seo/entity-index'
import { isTopicPathIndexable, TOPIC_KEEP_PATHS } from '@/lib/seo/topic-index'

export const revalidate = 1800  // 30분마다 재생성 (pipeline이 3시간 주기이므로 충분)

const BASE_URL = 'https://newsjeoul.co.kr'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // /top10, /youtube, /media101, /story/* — 구브랜드(침묵지수·보수/진보 비교) 라우트.
  // 홈으로 redirect 처리됐으므로 sitemap에서 제외한다 (브랜드 Audit P1/P3).
  // 2026-08-03: /election 제거 — PM 지시로 여론조사 갱신(update-elections 계열)을 중단했으므로
  // 데이터가 고정됐다. 갱신되지 않는 페이지를 changeFrequency:'daily'로 계속 광고하면 크롤러에
  // 잘못된 신호를 준다. 페이지 자체(app/election)와 polls_kr 데이터는 그대로 남겨뒀다 —
  // 갱신을 재개하면 이 줄만 되살리면 된다.
  // 2026-08-06: 도구 라우트를 레지스트리(lib/tools)에서 읽어 넣는다. 전에는 여기에 `/`와
  // `/topic`만 하드코딩돼 있어 /tools/ev-subsidy가 색인 대상에서 통째로 빠져 있었다 —
  // 구조화 데이터까지 갖춘 검색 착륙지인데 사이트맵에 없으면 크롤러가 늦게 찾는다.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/discoveries`, lastModified: '2026-10-27T00:55:30+09:00', changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/`,      changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/topic`, changeFrequency: 'daily', priority: 0.9 },
    // 2026-11-30: 운영 정보 쪽(소개·편집 원칙·연락처·개인정보처리방침·약관)
    ...['about', 'editors', 'contact', 'privacy', 'terms'].map((p) => ({
      url: `${BASE_URL}/${p}`,
      lastModified: '2026-11-30T00:00:00+09:00',
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
    ...TOOL_ROUTES.map((t) => ({
      url: `${BASE_URL}/tools/${t.slug}`,
      changeFrequency: t.changeFrequency,
      priority: 0.8,
    })),
  ]

  // 토픽 허브(설계서 §10.5) — 검색 착륙지이자 권위 누적 단위이므로 우선순위를 높게 둔다.
  // lastmod는 hubs 테이블의 updated_at을 쓴다(§10.5 "갱신 시 lastmod 반영").
  // 설계서는 사이트맵 분리(뉴스/허브/문서/추천)도 요구하는데, 허브가 1개인 지금은 분리 이득이
  // 없어 단일 사이트맵에 넣는다. 허브가 수십 개로 늘면 그때 분리한다.
  const hubRoutes: MetadataRoute.Sitemap = await (async () => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const [{ data }, { data: docs }] = await Promise.all([
        supabase.from('hubs').select('slug, updated_at'),
        supabase.from('hub_documents').select('hub_slug, slug, updated_at').eq('status', 'published'),
      ])
      const bySlug = new Map((data || []).map((h: any) => [h.slug, h.updated_at]))
      // ★ ALL_HUBS만 돌면 자동 생성 허브가 사이트맵에 영원히 안 들어간다(2026-08-05 수정).
      //   DB에만 있는 허브도 실제로 렌더되는 페이지이므로 합집합을 쓴다.
      const slugs = [...new Set([...ALL_HUBS.map((h) => h.slug), ...bySlug.keys()])]
      const hubUrls = slugs.map((slug) => ({
        url: `${BASE_URL}/hub/${slug}`,
        lastModified: bySlug.get(slug) ? new Date(bySlug.get(slug) as string) : (ALL_HUBS.find(h => h.slug === slug)?.updatedAtFallback ? new Date(ALL_HUBS.find(h => h.slug === slug)!.updatedAtFallback) : undefined),
        changeFrequency: 'daily' as const,
        priority: 0.9,
      }))
      // 에버그린 문서 — 검색 착륙지의 실제 본체다. 허브보다 덜 바뀌므로 weekly.
      const docUrls = (docs || []).map((d: any) => ({
        url: `${BASE_URL}/hub/${d.hub_slug}/${d.slug}`,
        lastModified: d.updated_at ? new Date(d.updated_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }))
      return [...hubUrls, ...docUrls]
    } catch {
      return ALL_HUBS.map((h) => ({
        url: `${BASE_URL}/hub/${h.slug}`,
        lastModified: new Date(h.updatedAtFallback),
        changeFrequency: 'daily' as const,
        priority: 0.9,
      }))
    }
  })()

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    // 유지 목록 이슈 글은 최근 1,000개 밖일 수 있어 slug 로 따로 가져온다(DEC-041).
    const keepSlugs = [...new Set(TOPIC_KEEP_PATHS.map((p) => p.split('/')[2]).filter(Boolean))]
    const [{ data: topics }, { data: keepTopics }, { data: entities }] = await Promise.all([
      supabase.from('topics').select('slug, category, updated_at').eq('status', 'active').order('updated_at', { ascending: false }).limit(1000),
      supabase.from('topics').select('slug, updated_at, ai_context').eq('status', 'active').in('slug', keepSlugs),
      supabase.from('entities').select('id, slug, updated_at, description, ai_analysis').eq('status', 'active').order('updated_at', { ascending: false }).limit(1000),
    ])

    const categoryRoutes: MetadataRoute.Sitemap = [...new Set((topics || []).map((t: any) => t.category).filter(Boolean))]
      .map((c: any) => ({
        url: `${BASE_URL}/category/${encodeURIComponent(c)}`,
        changeFrequency: 'daily' as const,
        priority: 0.7,
      }))

    // 2026-11-30: 이슈 글은 클릭 난 유지 목록만 사이트맵에 넣는다(페이지 robots 와 같은 함수 — lib/seo/topic-index.ts · DEC-041).
    const topicRoutes: MetadataRoute.Sitemap = (keepTopics || []).filter((t: any) => isTopicPathIndexable(`/topic/${t.slug}`)).map((t: any) => ({
      url: `${BASE_URL}/topic/${t.slug}`,
      lastModified: t.updated_at ? new Date(t.updated_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    }))

    // Expansion Engine(PM 지시 2026-07-19) — 하나의 Topic이 여러 개의 실제 색인 대상 페이지가 되도록,
    // ai_context.expansion_drafts에 쌓인 각 앵글도 /topic/{slug}/{angle}로 별도 등록한다.
    // 2026-08-10: 렌더링에 필요한 필드가 없는 draft는 사이트맵에서 뺀다.
    // 실측으로 /topic/lee-brazil-visit-economic-cooperation/compare가 500을 반환하고 있었다 —
    // angle만 있고 label·body가 비어 페이지가 그리다 터진 것이다. 페이지 쪽에서도 막았지만
    // (app/topic/[slug]/[angle]/page.tsx), 애초에 그릴 수 없는 URL을 색인해 달라고 광고하면
    // 크롤 예산만 쓰고 색인은 되지 않는다.
    const expansionRoutes: MetadataRoute.Sitemap = (keepTopics || []).flatMap((t: any) =>
      ((t.ai_context?.expansion_drafts || []) as any[])
        .filter((d) => d?.angle && d?.label && d?.title && d?.body && isTopicPathIndexable(`/topic/${t.slug}/${d.angle}`))
        .map((d) => ({
          url: `${BASE_URL}/topic/${t.slug}/${d.angle}`,
          lastModified: d.generated_at ? new Date(d.generated_at) : (t.updated_at ? new Date(t.updated_at) : new Date()),
          changeFrequency: 'weekly' as const,
          priority: 0.75,
        }))
    )

    // slug가 한글인 entity가 많다. <loc>은 인코딩된 URL이어야 하므로(sitemap 프로토콜)
    // 여기서 인코딩한다 — 페이지의 canonical도 같은 형태로 맞춰뒀다(2026-08-10).
    // 2026-11-30: 얇은 entity 는 사이트맵에서 뺀다(페이지 robots noindex 와 같은 기준 — lib/seo/entity-index.ts).
    const indexableEntities = await filterIndexableEntities((entities || []) as any[])
    const entityRoutes: MetadataRoute.Sitemap = indexableEntities.map((e: any) => ({
      url: `${BASE_URL}/entity/${encodeURIComponent(e.slug)}`,
      lastModified: e.updated_at ? new Date(e.updated_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }))

    // 신규 콘텐츠 장르(가이드/리뷰/비교/쇼핑) — 각 테이블이 아직 없으면 조용히 빈 배열만 반환된다.
    // 새 장르가 늘어도 lib/content-types.ts에 한 줄만 추가하면 여기는 안 건드려도 됨.
    const genericContentRoutes: MetadataRoute.Sitemap = (
      await Promise.all(
        ROUTABLE_CONTENT_TYPES.map(async ({ route, table }) => {
          const { data } = await supabase.from(table).select('slug, updated_at').limit(1000)
          return (data || []).map((item: any) => ({
            url: `${BASE_URL}/${route}/${item.slug}`,
            lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
          }))
        })
      )
    ).flat()

    return [...staticRoutes, ...mergeEditorialSitemap(hubRoutes), ...topicRoutes, ...expansionRoutes, ...categoryRoutes, ...entityRoutes, ...genericContentRoutes]
  } catch {
    return [...staticRoutes, ...mergeEditorialSitemap(hubRoutes)]
  }
}
