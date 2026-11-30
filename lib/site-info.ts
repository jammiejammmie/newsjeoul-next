// 사이트 운영 정보 한 곳(2026-11-30, GEO 감사 41/100 후속).
// 소개·약관·개인정보처리방침·스키마·llms.txt가 같은 사실을 쓰도록 여기만 고친다.
// 원칙: 실제로 확인된 사실만 적는다. 지어낸 팀원·경력·주소·연락처를 넣지 않는다.

export const SITE_URL = 'https://newsjeoul.co.kr'
export const SITE_NAME = '뉴스저울'
export const SITE_NAME_EN = 'Newsjeoul'
export const EDITORIAL_NAME = '뉴스저울 편집부'
export const SITE_DESCRIPTION =
  '공식 자료와 국내 언론 보도를 바탕으로 생활·디지털 선택을 돕는 가이드와 이슈 정리를 싣는 온라인 매체.'

// 실제로 존재를 확인한 공개 계정만 넣는다(2026-11-30 HTTP 200 확인).
export const SAME_AS: string[] = ['https://www.threads.com/@newsjeoul']

// 공개 문의 수단 — 아직 정해지지 않았다. 정해지면 여기에 넣고 /contact 문구가 자동으로 바뀐다.
// 개인 이메일을 넣지 않는다.
export const PUBLIC_CONTACT: { label: string; href: string } | null = null

// 방침·약관 시행일(내용을 바꾸면 갱신)
export const POLICY_EFFECTIVE_DATE = '2026-11-30'

export const EDITORIAL_ORG_SCHEMA = {
  '@type': 'Organization',
  name: EDITORIAL_NAME,
  url: `${SITE_URL}/about`,
}

export const PUBLISHER_SCHEMA = {
  '@type': 'Organization',
  name: SITE_NAME,
  alternateName: [SITE_NAME_EN, EDITORIAL_NAME],
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo-512.png`, width: 512, height: 512 },
}
