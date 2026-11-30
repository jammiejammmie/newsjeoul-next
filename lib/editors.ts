// 뉴스저울 필명 에디터 한 곳(2026-11-30, 사용자 승인 «분야별 필명 에디터 다시 쓰기»).
//
// 원칙: 필명은 뉴스저울 편집부가 분야별로 쓰는 이름이다. 실존 인물이 아니며 지어낸 경력·직함·경험을
// 화면에 내지 않는다. DB editors 표의 perspective_tag(«정책분석가» 등)·bio(«변호사 출신» 등)는
// 생성 문체 지시용 내부 값이라 화면·스키마에 쓰지 않는다 — 공개는 이름·담당 분야·말투만.
import { createClient } from '@supabase/supabase-js'
import { SITE_URL, EDITORIAL_NAME } from '@/lib/site-info'

export const PEN_NAME_DISCLOSURE =
  '뉴스저울 편집부의 분야별 필명입니다. 보도와 공식 자료를 AI 도구의 도움으로 정리합니다. 실존 인물이 아니며, 직접 써 보거나 겪지 않은 경험은 쓰지 않습니다.'

/** 생활·디지털 가이드(허브) 필명 — lib/hubs/*.ts 의 editor.name 과 같은 이름. */
export const HUB_PEN_NAMES: { id: string; name: string; areas: string; tone: string }[] = [
  { id: 'noh-jungmin', name: '노정민', areas: '모바일·가전·자동차', tone: '사양표보다 «내 상황에 맞나»를 먼저 묻는 말투' },
  { id: 'lim-sera', name: '임세라', areas: '노트북·PC', tone: '구성·옵션 차이를 숫자로 나란히 놓는 말투' },
  { id: 'seo-jihyun', name: '서지현', areas: '제도·지원금·생활비', tone: '신청 조건과 놓치기 쉬운 예외를 차근차근 짚는 말투' },
  { id: 'seo-jiwoo', name: '서지우', areas: '구독 서비스', tone: '요금제 조건을 생활 장면으로 풀어 주는 말투' },
  { id: 'han-doyun', name: '한도윤', areas: '오피스·생산성 도구', tone: '버전별 차이를 순서대로 따라 하게 쓰는 말투' },
]

export function hubPenName(name: string) {
  return HUB_PEN_NAMES.find((p) => p.name === name) || null
}

export function editorUrl(id: string) {
  return `${SITE_URL}/editors#${id}`
}

/** 기사 스키마 author(Person, 필명). 직함·경력 필드는 넣지 않는다. */
export function penNameSchema(name: string, id: string) {
  return {
    '@type': 'Person',
    name,
    url: editorUrl(id),
    description: `${EDITORIAL_NAME}의 필명`,
    worksFor: { '@type': 'Organization', name: EDITORIAL_NAME, url: `${SITE_URL}/about` },
  }
}

export type PublicEditor = { id: string; name: string; domains: string[]; tone: string; color: string }

function client() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}

function toPublic(e: any): PublicEditor {
  // «현장감 있는 1인칭에 가까운 어조»는 내부 문체 지시라 그대로 보이면 «당사자인 척»으로 읽힌다 — 공개 문구만 바꾼다.
  const tone = (e.style_signature || '').replace('현장감 있는 1인칭에 가까운 어조', '당사자 눈높이에서 짧게 말하는 어조')
  return { id: e.id, name: e.name, domains: e.domains || [], tone, color: e.avatar_color || '#8A8F98' }
}

/** 이슈 정리 글을 실제로 맡은 적 있는 필명만(배정 1회 이상). */
export async function getTopicEditors(): Promise<PublicEditor[]> {
  const { data } = await client()
    .from('editors')
    .select('id, name, domains, style_signature, avatar_color, assignment_count')
    .eq('active', true)
    .gt('assignment_count', 0)
    .order('assignment_count', { ascending: false })
  return (data || []).map(toPublic)
}

export async function getEditorsByIds(ids: string[]): Promise<PublicEditor[]> {
  const clean = ids.filter(Boolean)
  if (!clean.length) return []
  const { data } = await client().from('editors').select('id, name, domains, style_signature, avatar_color').in('id', clean)
  return (data || []).map(toPublic)
}
