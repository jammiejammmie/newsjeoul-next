import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, H2, P, UL } from '@/components/legal/LegalPage'
import { SITE_URL, POLICY_EFFECTIVE_DATE, EDITORIAL_NAME } from '@/lib/site-info'

export const metadata: Metadata = {
  title: '개인정보처리방침 — 뉴스저울',
  description: '뉴스저울이 처리하는 정보의 항목·목적·보관 기간과 외부 서비스, 이용자의 권리를 안내합니다.',
  alternates: { canonical: `${SITE_URL}/privacy` },
}

// 2026-11-30: 코드에서 실제로 확인한 처리만 적는다(분석·광고 스크립트 없음 확인).
// 새 수집 기능(구독 폼·분석 도구·광고 스크립트)을 켜기 전에 이 문서를 먼저 고친다.
export default function PrivacyPage() {
  return (
    <LegalPage title="개인정보처리방침" updated={POLICY_EFFECTIVE_DATE}>
      <P>
        뉴스저울(이하 «사이트»)은 회원가입·로그인 기능이 없습니다. 개인정보를 직접 입력받는 곳은 문의 양식 하나뿐입니다.
        아래는 사이트 이용 과정에서 실제로 처리되는 정보와 그 처리 방식입니다.
      </P>

      <H2>1. 처리하는 정보와 목적</H2>
      <UL items={[
        <><strong>접속 기록</strong> — 사이트를 호스팅하는 Netlify(미국) 서버가 접속 시 IP 주소, 브라우저 종류, 요청한 주소, 접속 시각을 자동으로 기록합니다. 서비스 제공·보안·장애 대응 목적이며, 사이트는 이 기록으로 개인을 식별하지 않습니다.</>,
        <><strong>문의 양식</strong> — 답장 받을 이메일(필수), 이름(선택), 문의 내용을 받습니다. 답변 목적으로만 쓰며, 답변 뒤 6개월 보관 후 삭제합니다. 접수 내용은 Netlify Forms(미국)에 저장되고 운영자에게 알림 메일로 전달됩니다.</>,
        <><strong>글 조회 수</strong> — 이슈 정리 글을 열면 «어느 글이 한 번 읽혔다»는 숫자만 데이터베이스(Supabase)에 1 더해집니다. 누가 읽었는지는 저장하지 않습니다. 같은 창에서 중복으로 세지 않도록 브라우저의 세션 저장소에 글 번호를 잠시 보관하며, 창을 닫으면 지워집니다.</>,
      ]} />

      <H2>2. 쿠키와 분석·광고 도구</H2>
      <P>
        사이트는 자체 쿠키를 설정하지 않고, 방문 분석 도구나 맞춤형 광고 스크립트를 설치하지 않았습니다. 이를 도입하게 되면 시행 전에 이 방침을 먼저 고쳐 알립니다.
      </P>

      <H2>3. 외부 서비스</H2>
      <UL items={[
        <><strong>Netlify</strong> — 사이트 호스팅(위 접속 기록)과 문의 양식 접수(Netlify Forms).</>,
        <><strong>Supabase</strong> — 글·조회 수 저장(개인 식별 정보 없음).</>,
        <><strong>Google Fonts</strong> — 글꼴 파일을 불러오는 과정에서 브라우저가 Google 서버에 접속하며, 이때 IP 주소 등 접속 정보가 Google에 전달됩니다.</>,
        <><strong>쿠팡 파트너스</strong> — 일부 글의 제휴 링크를 누르면 쿠팡 사이트로 이동하며, 이후의 정보 처리는 쿠팡의 개인정보처리방침을 따릅니다. 사이트는 클릭한 링크 단위의 횟수만 확인할 수 있고, 구매자 개인을 알 수 없습니다.</>,
      ]} />

      <H2>4. 보관 기간과 파기</H2>
      <P>조회 수는 글 단위 합계로만 보관합니다. 호스팅 접속 기록은 Netlify의 보관 정책에 따라 보관 후 삭제됩니다. 문의 양식으로 받은 이메일·내용은 답변 뒤 6개월이 지나면 Netlify Forms 접수 목록과 알림 메일에서 삭제합니다.</P>

      <H2>5. 제3자 제공</H2>
      <P>사이트는 이용자의 정보를 제3자에게 판매하거나 제공하지 않습니다. 법령에 따른 요청이 있는 경우는 예외입니다.</P>

      <H2>6. 이용자의 권리</H2>
      <P>이용자는 자신의 개인정보에 대해 열람·정정·삭제·처리정지를 요구할 수 있습니다. 브라우저 설정에서 세션 저장소를 지우거나 차단해도 사이트 이용에는 지장이 없습니다.</P>

      <H2>7. 개인정보 보호 담당</H2>
      <P>담당: {EDITORIAL_NAME}. 문의 방법은 <Link href="/contact" style={{ color: 'var(--link)' }}>연락처</Link> 페이지에 안내합니다.</P>

      <H2>8. 방침의 변경</H2>
      <P>이 방침은 {POLICY_EFFECTIVE_DATE}부터 적용됩니다. 내용이 바뀌면 이 페이지에 시행일과 함께 고지합니다.</P>
    </LegalPage>
  )
}
