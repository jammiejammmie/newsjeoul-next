// content_type 'topic' → NewsArticle, content_type 'entity' → Thing 하위타입
// (Entity는 뉴스 기사 자체가 아니라 대상이라 Article이 아닌 Thing류가 더 정확함)
//
// 2026-11-30(GEO 감사 41/100 후속): NewsArticle에 author(실제 편집부 명의 Organization)·
// publisher(정사각 로고)·image를 넣는다. 가상 필자(Person)를 author로 쓰지 않는다.
import { EDITORIAL_ORG_SCHEMA, PUBLISHER_SCHEMA, SITE_URL } from '@/lib/site-info'
import { penNameSchema } from '@/lib/editors'

export function generateArticleSchema(params: {
  headline: string
  description?: string | null
  url: string
  dateModified?: string | null
  datePublished?: string | null
  image?: string | null
  /** 필명 에디터(2026-11-30). 있으면 author=Person(필명), 없으면 편집부 Organization. */
  penName?: { name: string; id: string } | null
}) {
  const image = params.image || `${SITE_URL}/og?type=topic&title=${encodeURIComponent(params.headline)}`
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: params.headline,
    description: params.description || undefined,
    mainEntityOfPage: params.url,
    dateModified: params.dateModified || undefined,
    datePublished: params.datePublished || params.dateModified || undefined,
    image: [image],
    author: params.penName ? penNameSchema(params.penName.name, params.penName.id) : EDITORIAL_ORG_SCHEMA,
    publisher: PUBLISHER_SCHEMA,
  }
}

// 2026-11-30: 'product' → Product 매핑 제거. 엔티티 추출기의 type=product 에는 «아파트»처럼
// 상품이 아닌 대상이 섞여 있고(실측), Product 는 offers/review 없이 내면 구조화 데이터 오류가 된다.
const ENTITY_TYPE_SCHEMA: Record<string, string> = {
  person: 'Person',
  company: 'Organization',
  organization: 'Organization',
  country: 'Country',
}

export function generateEntitySchema(params: {
  name: string
  entityType: string
  description?: string | null
  url: string
  dateModified?: string | null
}) {
  return {
    '@context': 'https://schema.org',
    '@type': ENTITY_TYPE_SCHEMA[params.entityType] || 'Thing',
    name: params.name,
    description: params.description || undefined,
    mainEntityOfPage: params.url,
    dateModified: params.dateModified || undefined,
  }
}
