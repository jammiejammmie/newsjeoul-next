import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, H2, P, UL } from '@/components/legal/LegalPage'
import { SITE_URL, POLICY_EFFECTIVE_DATE } from '@/lib/site-info'

export const metadata: Metadata = {
  title: '이용약관 — 뉴스저울',
  description: '뉴스저울 이용 조건, 콘텐츠 저작권, 정보의 한계와 제휴 링크에 관한 약관.',
  alternates: { canonical: `${SITE_URL}/terms` },
}

export default function TermsPage() {
  return (
    <LegalPage title="이용약관" updated={POLICY_EFFECTIVE_DATE}>
      <H2>1. 목적</H2>
      <P>이 약관은 뉴스저울(newsjeoul.co.kr, 이하 «사이트»)이 제공하는 글·계산 도구 등 콘텐츠의 이용 조건을 정합니다. 사이트를 이용하면 이 약관에 동의한 것으로 봅니다.</P>

      <H2>2. 콘텐츠의 성격</H2>
      <UL items={[
        '사이트의 글은 공개 자료와 언론 보도를 바탕으로 정리한 일반 정보이며, 법률·세무·의료·투자 자문이 아닙니다.',
        '제도·가격·사양은 바뀔 수 있습니다. 신청·구매 전에는 글에 적힌 공식 출처에서 최신 내용을 확인해 주세요.',
        '계산 도구의 결과는 입력값과 공개 기준에 따른 추정치이며, 실제 지급·결정 금액과 다를 수 있습니다.',
        '이슈 정리 글은 AI가 언론 보도를 요약해 만든 글입니다. 정확한 내용은 함께 표시한 원문 기사에서 확인해 주세요.',
      ]} />

      <H2>3. 저작권</H2>
      <P>사이트가 작성한 글·도식의 저작권은 뉴스저울에 있습니다. 출처(사이트 이름과 글 주소)를 밝힌 짧은 인용은 허용하며, 글 전체를 복제·배포하려면 사전 허락이 필요합니다. 인용한 원문 기사·공식 자료의 권리는 각 권리자에게 있습니다.</P>

      <H2>4. 제휴 링크</H2>
      <P>일부 글에는 쿠팡 파트너스 링크가 있으며, 이를 통한 구매 시 사이트가 일정액의 수수료를 받습니다. 구매·결제·배송·환불은 해당 판매처의 약관을 따르며, 사이트는 거래 당사자가 아닙니다.</P>

      <H2>5. 금지 행위</H2>
      <P>사이트 운영을 방해하는 과도한 자동 요청, 보안 취약점 악용, 콘텐츠를 출처 없이 대량 복제하는 행위를 금지합니다.</P>

      <H2>6. 책임의 한계</H2>
      <P>사이트는 정확한 정보를 싣기 위해 노력하지만, 정보를 이용해 내린 결정의 결과에 대해서는 법령이 정한 범위를 넘어 책임지지 않습니다. 오류를 알려 주시면 확인 후 고칩니다(<Link href="/contact" style={{ color: 'var(--link)' }}>연락처</Link>).</P>

      <H2>7. 약관의 변경</H2>
      <P>이 약관은 {POLICY_EFFECTIVE_DATE}부터 적용됩니다. 바뀌면 이 페이지에 시행일과 함께 고지합니다. 개인정보 처리는 <Link href="/privacy" style={{ color: 'var(--link)' }}>개인정보처리방침</Link>을 따릅니다.</P>
    </LegalPage>
  )
}
