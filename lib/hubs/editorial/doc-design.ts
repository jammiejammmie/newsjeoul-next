// 가이드 글 디자인(DEC-044) 보조 함수. 2026-12-01 시험 1편 → 같은 날 가이드 글 전체로 확대(주소 목록 제거).

/** 목록 줄 «용어: 설명» 에서 앞 용어만 굵게 보이도록 가른다. 글자는 그대로(콜론 포함) 둔다. */
export function splitTerm(line: string): { term: string; rest: string } | null {
  const m = line.match(/^([^:：«»\[\]\n]{2,40}):\s+([\s\S]+)$/)
  return m ? { term: `${m[1]}:`, rest: m[2] } : null
}
