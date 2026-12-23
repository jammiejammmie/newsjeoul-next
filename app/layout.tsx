import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'
import './local-font.css'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { PUBLISHER_SCHEMA, SITE_DESCRIPTION, SAME_AS, SITE_URL } from '@/lib/site-info'

const TAGLINE = '뉴스저울 — 알고 고르면, 달라집니다'
const DESC = '고장 해결부터 수리·교체 비교까지. 공식 자료로 확인하고 필요한 선택을 돕는 생활·디지털 가이드.'

export const metadata: Metadata = {
  title: TAGLINE,
  description: DESC,
  openGraph: {
    title: TAGLINE,
    description: DESC,
    url: 'https://newsjeoul.co.kr',
    siteName: '뉴스저울',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: 'https://newsjeoul.co.kr/og?type=weight&title=%EB%89%B4%EC%8A%A4%EC%A0%80%EC%9A%B8', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TAGLINE,
    description: DESC,
    images: ['https://newsjeoul.co.kr/og?type=weight&title=%EB%89%B4%EC%8A%A4%EC%A0%80%EC%9A%B8'],
  },
}

// 사이트 전체 1회성 스키마(Organization/WebSite+SearchAction) — 페이지별 NewsArticle/BreadcrumbList
// 등(lib/schema/*)과 별개로, 검색엔진이 "이 사이트 자체가 무엇인지" 이해하는 최상위 신호.
// PM 지시(2026-07-22 "Schema.org 강화") — 기존엔 페이지별 스키마만 있고 사이트 단위 스키마가 없었음.
// 2026-11-30: GEO 감사 후속 — 정사각 로고·alternateName·description·sameAs(실재 계정만)·소개 쪽.
const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  ...PUBLISHER_SCHEMA,
  description: SITE_DESCRIPTION,
  sameAs: SAME_AS,
  publishingPrinciples: `${SITE_URL}/about`,
}
const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '뉴스저울',
  url: 'https://newsjeoul.co.kr',
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: 'https://newsjeoul.co.kr/search?q={search_term_string}' },
    'query-input': 'required name=search_term_string',
  },
}

const HOME_MENU = [
  { href: '/#guides', label: '가이드 전체' },
  { href: '/hub/galaxy-z-fold8', label: '스마트폰' },
  { href: '/hub/galaxy-buds4', label: '이어폰' },
  { href: '/hub/galaxy-book5-pro', label: '노트북' },
  { href: '/hub/robot-vacuum-2026', label: '생활가전' },
  { href: '/hub/energy-voucher', label: '생활·지원 제도' },
  { href: '/discoveries', label: '신박한 발견' },
]

function HomeHeader() {
  return (
    <header className="hidden nj-home-header">
      <div className="nj-home-notice">
        <div className="nj-home-wrap">공식 자료를 확인하는 생활·디지털 가이드 · 일부 글에 광고 링크가 있습니다.</div>
      </div>
      <div className="nj-home-masthead nj-home-wrap">
        <Link href="/" className="nj-home-logo"><span aria-hidden="true">⚖</span> 뉴스저울</Link>
        <form action="/search" role="search" aria-label="뉴스저울 검색" className="nj-home-search">
          <input type="search" name="q" aria-label="검색어" placeholder="충전, 케이블, 가습기를 찾아보세요" required />
          <button type="submit">검색</button>
        </form>
        <nav aria-label="빠른 링크" className="nj-home-quick">
          <a href="/#compare">비용 비교</a>
          <Link href="/topic">이슈</Link>
        </nav>
      </div>
      <div className="nj-home-menu">
        <nav className="nj-home-wrap" aria-label="가이드 메뉴">
          {HOME_MENU.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
      </div>
    </header>
  )
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
        <link rel="preload" href="/fonts/Pretendard-Medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_SCHEMA) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_SCHEMA) }} />
      </head>
      <body>
        <Nav />
        <HomeHeader />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
