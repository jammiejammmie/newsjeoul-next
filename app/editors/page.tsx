import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, H2, P } from '@/components/legal/LegalPage'
import EditorAvatar from '@/components/EditorAvatar'
import { SITE_URL } from '@/lib/site-info'
import { HUB_PEN_NAMES, PEN_NAME_DISCLOSURE, getTopicEditors } from '@/lib/editors'

export const revalidate = 3600

export const metadata: Metadata = {
  title: '필명 에디터 소개 — 뉴스저울',
  description: '뉴스저울 편집부가 분야별로 쓰는 필명과 담당 분야, 글을 만드는 방식을 밝힙니다.',
  alternates: { canonical: `${SITE_URL}/editors` },
}

function Card({ id, name, areas, tone, color }: { id: string; name: string; areas: string; tone: string; color?: string }) {
  return (
    <div id={id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '14px 0', borderBottom: '1px solid var(--border)', scrollMarginTop: 80 }}>
      <EditorAvatar name={name} color={color} />
      <div>
        <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--text)' }}>{name} <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>필명 · {areas}</span></div>
        {tone && <div style={{ fontSize: 13.5, color: 'var(--text2)', lineHeight: 1.7, marginTop: 3 }}>말투: {tone}</div>}
      </div>
    </div>
  )
}

export default async function EditorsPage() {
  const topicEditors = await getTopicEditors().catch(() => [])
  return (
    <LegalPage title="필명 에디터 소개" updated="2026-11-30">
      <P>{PEN_NAME_DISCLOSURE}</P>
      <P>
        생활·디지털 가이드는 공식 자료와 대조해 정리합니다. 이슈 정리 글은 수집한 언론 보도를 AI가 자동으로 정리하며, 글마다 원문 기사 링크를 둡니다.
        필명 옆에 적힌 것은 담당 분야와 글의 말투뿐이고, 경력·직함은 적지 않습니다. 운영 원칙은 <Link href="/about" style={{ color: 'var(--link)' }}>소개와 편집 원칙</Link>에 있습니다.
      </P>

      <H2>생활·디지털 가이드</H2>
      {HUB_PEN_NAMES.map((p) => <Card key={p.id} id={p.id} name={p.name} areas={p.areas} tone={p.tone} color="#3F5B8B" />)}

      {topicEditors.length > 0 && (
        <>
          <H2>이슈 정리</H2>
          <P>이슈마다 분야에 맞는 필명이 배정됩니다. 지금까지 글을 맡은 필명 {topicEditors.length}개입니다.</P>
          {topicEditors.map((e) => <Card key={e.id} id={`ed-${e.id}`} name={e.name} areas={e.domains.join('·') || '이슈'} tone={e.tone} color={e.color} />)}
        </>
      )}
    </LegalPage>
  )
}
