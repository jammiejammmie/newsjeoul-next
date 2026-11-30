// 가이드 글 새 디자인(v2) 시험 대상 — 2026-12-01 디자인 스킬 시험(hallmark·taste-skill 원칙).
// 이 목록에 든 글만 app/hub/doc-v2.css 를 받는다. 다른 글은 지금 틀 그대로(출력 HTML 변화 없음).
// 판정 뒤 넓힐 때는 여기에 주소를 더하기만 하면 된다.
export const DOC_DESIGN_V2 = new Set<string>([
  '/hub/winter-heating/boiler-away-mode-vs-lower-temp',
])

/** 목록 줄 «용어: 설명» 에서 앞 용어만 굵게 보이도록 가른다. 글자는 그대로(콜론 포함) 둔다. */
export function splitTerm(line: string): { term: string; rest: string } | null {
  const m = line.match(/^([^:：«»\[\]\n]{2,40}):\s+([\s\S]+)$/)
  return m ? { term: `${m[1]}:`, rest: m[2] } : null
}
