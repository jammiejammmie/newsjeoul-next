import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, H2, P, UL } from '@/components/legal/LegalPage'
import { SITE_URL, SITE_NAME, EDITORIAL_NAME, SAME_AS } from '@/lib/site-info'

export const metadata: Metadata = {
  title: '뉴스저울 소개와 편집 원칙',
  description: '뉴스저울이 어떤 글을 싣는지, 글을 어떻게 만들고 무엇을 지키는지, 광고·제휴를 어떻게 표시하는지 정리했습니다.',
  alternates: { canonical: `${SITE_URL}/about` },
}

const ABOUT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: '뉴스저울 소개와 편집 원칙',
  url: `${SITE_URL}/about`,
  about: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, sameAs: SAME_AS },
}

export default function AboutPage() {
  return (
    <LegalPage title="뉴스저울 소개와 편집 원칙" updated="2026-11-30">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_SCHEMA) }} />
      <P>
        뉴스저울은 국내 독자가 생활·디지털 제품과 제도를 고를 때, 그리고 오늘의 이슈를 따라갈 때 판단에 필요한 사실을
        한곳에 정리하는 온라인 매체입니다. 모든 글은 {EDITORIAL_NAME} 명의로 발행합니다.
      </P>

      <H2>어떤 글을 싣나요</H2>
      <UL items={[
        <><Link href="/" style={{ color: 'var(--link)' }}>생활·디지털 가이드</Link> — 제품 고장 해결, 수리·교체 비교, 신청형 제도(바우처·보조금 등)의 조건과 절차.</>,
        <><Link href="/topic" style={{ color: 'var(--link)' }}>이슈 정리</Link> — 국내 언론 보도를 묶어 흐름·쟁점·관련 대상을 정리한 글. 근거가 된 원문 기사 링크를 함께 둡니다.</>,
        <>계산 도구 — 예: <Link href="/tools/ev-subsidy" style={{ color: 'var(--link)' }}>전기차 보조금 계산기</Link>.</>,
      ]} />

      <H2>글은 이렇게 만듭니다</H2>
      <P>
        뉴스저울의 글은 공개된 공식 자료(정부·기관 발표, 제조사 공식 사양·고객지원 문서)와 국내 언론 보도를 바탕으로
        AI 도구의 도움을 받아 작성합니다. 이슈 정리 글은 수집한 보도를 AI가 자동으로 요약·정리하며, 이 사실을 숨기지 않습니다.
      </P>

      <H2>필명 에디터</H2>
      <P>
        글에 붙는 이름(예: 노정민·서지현)은 {EDITORIAL_NAME}가 분야별로 쓰는 필명입니다. 실존 인물이 아니며, 담당 분야와 말투만 다르고 경력·직함은 적지 않습니다.
        필명 목록은 <Link href="/editors" style={{ color: 'var(--link)' }}>필명 에디터 소개</Link>에 있습니다.
      </P>

      <H2>편집 원칙</H2>
      <UL items={[
        '직접 써 보거나 시험하지 않은 것을 써 본 것처럼 쓰지 않습니다. 가상의 필자나 지어낸 경험담을 쓰지 않습니다.',
        '확인된 사실과 추정·전망을 구분해 씁니다. 확인하지 못한 내용은 단정하지 않습니다.',
        '숫자·날짜·금액은 출처와 기준일을 함께 적고, 근거가 된 원문으로 이어지는 링크를 둡니다.',
        '실존 인물의 직함·소속은 원문 보도에 나온 그대로 쓰고, 기억이나 추측으로 채우지 않습니다.',
        '가격처럼 자주 바뀌는 정보는 확인 시점을 적고, 최저가를 약속하지 않습니다.',
        '오류가 확인되면 본문을 고치고 수정 사실을 밝힙니다.',
      ]} />

      <H2>광고와 제휴 표시</H2>
      <P>
        일부 글에는 쿠팡 파트너스 링크가 있으며, 이를 통해 구매하면 뉴스저울이 일정액의 수수료를 받습니다. 제휴 링크가 있는 자리에는
        그 사실을 바로 옆에 표시하고, 제휴 여부가 글의 결론을 바꾸지 않도록 합니다.
      </P>

      <H2>문의</H2>
      <P>문의 방법은 <Link href="/contact" style={{ color: 'var(--link)' }}>연락처</Link> 페이지에 안내합니다.</P>
    </LegalPage>
  )
}
