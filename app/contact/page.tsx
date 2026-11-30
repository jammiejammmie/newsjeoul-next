import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, H2, P } from '@/components/legal/LegalPage'
import { SITE_URL, PUBLIC_CONTACT, SAME_AS } from '@/lib/site-info'

export const metadata: Metadata = {
  title: '연락처 — 뉴스저울',
  description: '뉴스저울에 오류 신고·정정 요청·제휴 문의를 보내는 방법.',
  alternates: { canonical: `${SITE_URL}/contact` },
}

export default function ContactPage() {
  return (
    <LegalPage title="연락처" updated="2026-11-30">
      <H2>문의 방법</H2>
      {PUBLIC_CONTACT ? (
        <P>오류 신고·정정 요청·제휴 문의는 <a href={PUBLIC_CONTACT.href} style={{ color: 'var(--link)' }}>{PUBLIC_CONTACT.label}</a>(으)로 보내 주세요.</P>
      ) : (
        <P>문의 양식은 준비 중입니다. 준비되는 대로 이 페이지에 안내합니다.</P>
      )}

      <H2>보내 주시면 좋은 내용</H2>
      <P>오류 신고라면 해당 글 주소, 틀린 부분, 근거가 되는 자료(공식 발표·원문 기사 링크)를 함께 알려 주시면 빠르게 확인할 수 있습니다.</P>

      {SAME_AS.length > 0 && (
        <>
          <H2>공개 계정</H2>
          <P>
            새 글 소식은 공개 계정에서도 전합니다:{' '}
            {SAME_AS.map((u, i) => (
              <span key={u}>{i > 0 && ', '}<a href={u} rel="noopener" style={{ color: 'var(--link)' }}>{u.replace('https://www.', '')}</a></span>
            ))}
          </P>
        </>
      )}

      <P>편집 원칙은 <Link href="/about" style={{ color: 'var(--link)' }}>소개</Link>, 개인정보 처리는 <Link href="/privacy" style={{ color: 'var(--link)' }}>개인정보처리방침</Link>에 있습니다.</P>
    </LegalPage>
  )
}
