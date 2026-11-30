// /entity 색인 기준 한 곳(2026-11-30, GEO 감사 «얇은 쪽 1,000개» 후속).
// 페이지 메타(robots)와 사이트맵이 같은 함수를 쓴다 — 둘이 엇갈리면 «색인 안 함인데 사이트맵엔 있음»이 된다.
//
// 기준(실측 2026-11-30: 활성 1,000개 중 설명 0자 1,000개, 자동 분석 있는 것 7개):
//  - 대상에 대한 고유 설명(description + ai_analysis)이 MIN_TEXT자 이상이고
//  - 연결된 이슈가 MIN_TOPICS개 이상일 때만 색인한다.
// 삭제하지 않는다 — 페이지는 그대로 열리고 내부 링크로 탐색된다(noindex, follow).
import { createClient } from '@supabase/supabase-js'

export const ENTITY_MIN_TEXT = 300
export const ENTITY_MIN_TOPICS = 3

export function entityTextLength(e: { description?: string | null; ai_analysis?: string | null }): number {
  return (e.description || '').trim().length + (e.ai_analysis || '').trim().length
}

export function isEntityIndexable(e: { description?: string | null; ai_analysis?: string | null }, topicCount: number): boolean {
  return entityTextLength(e) >= ENTITY_MIN_TEXT && topicCount >= ENTITY_MIN_TOPICS
}

/** 글자 수 기준을 통과한 후보들만 이슈 연결 수를 센다(후보가 적어 요청이 작다). */
export async function filterIndexableEntities<T extends { id: string; description?: string | null; ai_analysis?: string | null }>(entities: T[]): Promise<T[]> {
  const candidates = entities.filter((e) => entityTextLength(e) >= ENTITY_MIN_TEXT)
  if (candidates.length === 0) return []
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  const { data } = await supabase.from('topic_entities').select('entity_id').in('entity_id', candidates.map((e) => e.id))
  const count = new Map<string, number>()
  for (const r of data || []) count.set((r as any).entity_id, (count.get((r as any).entity_id) || 0) + 1)
  return candidates.filter((e) => isEntityIndexable(e, count.get(e.id) || 0))
}
