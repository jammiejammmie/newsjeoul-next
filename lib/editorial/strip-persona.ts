// 가상 필자 문장 걸러내기(2026-11-30, GEO 감사 «AI 필자 인격과 뉴스의 충돌» 후속).
//
// 이미 발행된 이슈 글(topics.ai_context)에는 «저는 원래 가전 담당이라…», «저도 가전 리뷰하듯…»처럼
// 존재하지 않는 필자의 1인칭 경험 문장이 섞여 있다(실측: 최근 400개 토픽 중 다수).
// 운영 DB 를 고치지 않고(승인 경계), 화면에 내보내기 전에 그 문장만 뺀다. 새 글은 생성 지시문에서
// 같은 규칙으로 막는다(netlify/functions/generate-editorial-draft-background.js·generate-expansion-drafts-background.js).
//
// 대상: 지면 필자가 «저/제/필자»로 자기 경험·습관·담당을 말하는 문장, 가상 직무 경험 표현.
// 인용부호 안의 독자 목소리(«'내가 여행 갈 때…'»)는 건드리지 않는다 — 1인칭 «저(는/도/가)» 꼴만 본다.
const PERSONA_RE = /(^|[\s(])(저는|저도|제가|저 역시|저처럼|저희는|저희가|제 경험|제 생각|필자는|필자도)(?=[\s,])|원래 [^\s]{1,8} ?담당|리뷰(할 때|하듯|하는 사람)|평소라면 [^.]{0,30}(시간에|때)/

function splitSentences(paragraph: string): string[] {
  // 마침표 뒤에 공백·끝이 올 때만 자른다 — «'뭐가 결정됐다는 거야?'인데» 처럼 따옴표 안 물음표에서 자르지 않는다.
  return paragraph.match(/[\s\S]+?[.!?…]+["'”’)]*(?:\s+|$)|[\s\S]+$/g) || [paragraph]
}

export function stripPersonaSentences(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .split(/(\n\s*\n)/)
    .map((chunk) => {
      if (/^\n\s*\n$/.test(chunk)) return chunk
      return splitSentences(chunk).filter((s) => !PERSONA_RE.test(s)).join('').trim()
    })
    .join('')
    .replace(/(\n\s*\n){2,}/g, '\n\n')
    .trim()
}

export function hasPersonaSentence(text: string | null | undefined): boolean {
  return !!text && splitSentences(text).some((s) => PERSONA_RE.test(s))
}
