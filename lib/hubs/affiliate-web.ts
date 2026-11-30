// 가이드 글 수익 동선(«거미줄», DEC-042) 규칙 검사 한 곳.
// 빌드 때 lib/hubs/index.ts 가 모든 편집 글에 돌리고, 어기면 빌드를 멈춘다 —
// 저품질 패턴(이유 없는 버튼·같은 주소 반복·링크만 있는 문단)이 화면에 나갈 수 없게.
import type { HubDocument } from './index'

import rules from './affiliate-web-rules.json'

export const AFFILIATE_WEB = rules

const sentences = (t: string) => t.split(/(?<=[.!?。])\s+/).map(x => x.trim()).filter(Boolean)

/** 문제 목록을 돌려준다. 비어 있으면 통과. 상품 카드가 없는 글은 검사하지 않는다. */
export function lintAffiliateWeb(path: string, doc: HubDocument, knownSlots: Set<string>): string[] {
  const problems: string[] = []
  const products = doc.blocks.flatMap(b => b.products ?? [])
  const tableRows = doc.blocks.flatMap(b => b.pickTable?.rows ?? [])
  if (!products.length && !tableRows.length) return problems
  const at = (m: string) => problems.push(`${path}: ${m}`)

  const slots = products.map(p => p.slot)
  const dup = slots.filter((s, i) => slots.indexOf(s) !== i)
  if (dup.length) at(`같은 상품 카드 반복: ${[...new Set(dup)].join(', ')}`)
  const distinct = new Set(slots)
  if (distinct.size < AFFILIATE_WEB.minProducts || distinct.size > AFFILIATE_WEB.maxProducts) at(`서로 다른 상품 ${distinct.size}개 — ${AFFILIATE_WEB.minProducts}~${AFFILIATE_WEB.maxProducts}개여야 함`)
  for (const p of products) {
    if (!knownSlots.has(p.slot)) at(`등록 안 된 슬롯: ${p.slot}`)
    const why = p.why.trim()
    if (why.length < AFFILIATE_WEB.whyMin || why.length > AFFILIATE_WEB.whyMax) at(`${p.slot} 이유 길이 ${why.length}자 — ${AFFILIATE_WEB.whyMin}~${AFFILIATE_WEB.whyMax}자`)
    if (sentences(why).length > AFFILIATE_WEB.whyMaxSentences) at(`${p.slot} 이유가 ${AFFILIATE_WEB.whyMaxSentences}문장을 넘음`)
    if (AFFILIATE_WEB.hypeWords.some((w) => why.includes(w))) at(`${p.slot} 이유에 과장 문구`)
  }
  // 표 칸은 같은 글의 카드로만 잇는다(새 제휴 주소 금지) — 카드가 없는 슬롯을 가리키면 실패.
  for (const r of tableRows) if (r.slot && !distinct.has(r.slot)) at(`추천표 «${r.situation}» 칸의 ${r.slot} 은 본문 카드가 없음`)
  if (tableRows.length && tableRows.some(r => !r.slot)) at('추천표에 링크 없는 칸이 있음')

  // 본문에 제휴 주소(/go/)를 직접 박지 않는다 — 카드 하나 = 이유 하나 원칙.
  for (const b of doc.blocks) {
    if (/\]\(\/go\//.test(b.content)) at(`«${b.heading}» 본문에 /go/ 링크 직접 사용`)
    for (const para of b.content.split(/\n{2,}/)) {
      const rest = para.replace(/\[[^\]]+\]\([^)]+\)/g, '').replace(/[\s\-·,.:()]/g, '')
      if (/\]\(/.test(para) && rest.length < 15) at(`«${b.heading}» 링크만 있는 문단`)
    }
  }

  const rel = doc.relatedGuides ?? []
  if (rel.length < AFFILIATE_WEB.minRelated || rel.length > AFFILIATE_WEB.maxRelated) at(`함께 보면 좋은 가이드 ${rel.length}개 — ${AFFILIATE_WEB.minRelated}~${AFFILIATE_WEB.maxRelated}개여야 함`)
  for (const g of rel) {
    if (!/^\/hub\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(g.href)) at(`관련 가이드 주소 형식: ${g.href}`)
    if (g.why.trim().length < 10) at(`관련 가이드 «${g.title}» 이유 없음`)
  }
  if (new Set(rel.map(g => g.href)).size !== rel.length) at('관련 가이드 주소 중복')
  return problems
}
