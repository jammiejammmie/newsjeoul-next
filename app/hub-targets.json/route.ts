import { ALL_HUBS } from '@/lib/hubs'
import { EDITORIAL_DOCUMENTS } from '@/lib/hubs/editorial'

// 에버그린 문서 생성 함수(netlify/functions/generate-hub-documents-background.js)가
// "어떤 문서를 써야 하는가"를 알아내는 목록.
//
// 왜 라우트인가: 파일럿 허브의 설정은 lib/hubs/*.ts에 있고 빌드에 컴파일된다. Netlify 함수는
// 그 TS를 읽을 수 없다. 빌드 스크립트로 JSON을 떨어뜨리는 방법도 있지만, 그러면 스크립트를
// 깜빡한 순간부터 목록이 조용히 낡는다. 앱이 직접 내보내면 레지스트리와 어긋날 수 없다.
//
// 공개 URL이지만 노출되는 건 이미 허브 페이지에 그대로 보이는 가이드 제목이다.
export const revalidate = 3600

// 2026-08-12: 항목을 제목 문자열에서 {title, slug} 객체로 바꿨다. 문서 URL을 사람이 정한
// 키워드로 두기 위해서다(생성 함수가 slug가 있으면 그대로 쓴다). 소비 측은 문자열 항목도
// 계속 받아들이므로, 배포 시차나 캐시로 옛 형식이 잠깐 남아도 생성이 멈추지 않는다.
export async function GET() {
  // intent는 생성 프롬프트에 그대로 들어간다(2026-08-12) — 제목이 비슷한 문서끼리 같은 내용을
  // 반복해 서로 순위를 갉아먹는 것을 막는 경계선이다. 없는 항목은 그대로 비운다.
  // 2026-11-30(DEC-042): 사람이 쓴 편집 글(lib/hubs/editorial)이 이미 있는 항목은 생성 대상에서 뺀다 —
  // 화면은 편집 글이 이기므로 AI 문서는 유료 호출만 쓰고 보이지도 않는다.
  const items = (hub: string, list: { title: string; slug?: string; intent?: string; facts?: string[] }[]) => {
    const authored = new Set((EDITORIAL_DOCUMENTS[hub] ?? []).map((d) => d.slug))
    return list.filter((i) => !(i.slug && authored.has(i.slug))).map((i) => ({ title: i.title, slug: i.slug, intent: i.intent, facts: i.facts }))
  }

  const payload = ALL_HUBS.map((h) => ({
    slug: h.slug,
    title: h.title,
    kind: h.kind,
    // 2026-08-12 추가: Threads 배급이 "이 뉴스 토픽이 어떤 허브와 관련 있는가"를 판정할 때
    // 쓴다(netlify/functions/threads-strategy.js scoreHubMatch). 허브 페이지가 기사를
    // 끌어올 때 쓰는 것과 같은 키워드를 그대로 내보내야 판정 기준이 두 벌로 갈리지 않는다.
    newsKeywords: h.newsKeywords,
    newsExclude: h.newsExclude ?? [],
    // 가이드 수익 동선(DEC-042): 생성 문서가 고를 수 있는 상품 슬롯(링크가 채워진 것만).
    affiliateSlots: h.affiliate.allowed ? h.affiliate.slots.filter((a) => a.targetUrl).map((a) => ({ slot: a.slot, label: a.label })) : [],
    items: {
      howto: items(h.slug, h.evergreen.howto.items),
      troubleshoot: items(h.slug, h.evergreen.troubleshoot.items),
      compare: items(h.slug, h.evergreen.compare.items),
      buying: items(h.slug, h.evergreen.buying.items),
    },
  }))
  return Response.json(payload, {
    headers: { 'X-Robots-Tag': 'noindex' },
  })
}
