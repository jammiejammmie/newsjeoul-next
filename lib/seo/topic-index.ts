// /topic(자동 이슈 정리 글) 색인 기준 한 곳(2026-11-30, 네이버 서치어드바이저 실측 후속 · DEC-041).
// 페이지 메타(robots)와 사이트맵이 같은 함수를 쓴다 — 둘이 엇갈리면 «색인 안 함인데 사이트맵엔 있음»이 된다.
//
// 기준: 30일 동안 검색 클릭이 1회 이상 난 이슈 글 40개(topic-keep.json)만 색인한다.
//  - 근거 D:/04_조사/뉴스저울_서치어드바이저_1130/실측.md §4 — 사이트맵 /topic 2,059개 중 클릭 0 = 2,047개(99.4%).
//  - 사이트맵 밖 /topic, 앞으로 새로 생기는 이슈 글도 같은 규칙(목록에 없으면 noindex,follow)이다.
// 삭제하지 않는다 — 페이지는 그대로 열리고 내부 링크로 탐색된다(noindex, follow).
// 목록을 바꿀 때는 새 실측(서치어드바이저 30일 클릭)으로만 고친다.
import keep from './topic-keep.json'

const KEEP = new Set<string>(keep as string[])

/** path 예: '/topic/yoo-jaesuk-son-jiho-update' 또는 '/topic/x/faq' */
export function isTopicPathIndexable(path: string): boolean {
  return KEEP.has(path)
}

export function topicRobots(path: string): { index: boolean; follow: boolean } {
  return { index: isTopicPathIndexable(path), follow: true }
}

export const TOPIC_KEEP_PATHS: readonly string[] = keep as string[]
