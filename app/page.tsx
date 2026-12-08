import type { Metadata } from 'next'
import EditorialHome, { type HomeGuide } from '@/components/editorial/EditorialHome'
import { EDITORIAL_DOCUMENTS } from '@/lib/hubs/editorial'
import { DISCOVERY_CARDS, DISCOVERY_ROUTES } from '@/lib/hubs/editorial/discoveries'
import { editorialVisual } from '@/lib/hubs/editorial/visuals'

export const metadata: Metadata = {
  title: '뉴스저울 — 알고 고르면, 달라집니다',
  description: '고장 해결부터 수리·교체 비교까지. 공식 자료로 확인하고, 필요한 지출을 판단하는 생활·디지털 가이드.',
  alternates: { canonical: 'https://newsjeoul.co.kr/' },
  openGraph: { title: '뉴스저울 — 알고 고르면, 달라집니다', description: '고장 해결부터 수리·교체 비교까지. 필요한 선택을 돕는 가이드.', url: 'https://newsjeoul.co.kr/', type: 'website' },
}

const categories: Record<string, string> = {
  'galaxy-buds4': '이어폰·오디오',
  'galaxy-book5-pro': '노트북·주변기기',
  'lg-gram-2026': '노트북·주변기기',
  'robot-vacuum-2026': '생활가전',
  'humidifier': '생활가전',
  'carbon-heated-mat': '생활가전',
  'winter-heating': '생활가전',
  'melon-streaming': '구독 생활',
  'energy-voucher': '생활·지원 제도',
}

const formats: Record<string, string> = {
  buying: '구매 판단',
  troubleshoot: '문제 해결',
  howto: '사용법',
  compare: '비교',
}

const featureImages = {
  '/hub/galaxy-buds4/single-bud-replacement': { src: '/images/editorial/buds.webp', illustration: true },
  '/hub/winter-heating/boiler-away-mode-vs-lower-temp': { src: '/images/editorial/boiler-away/heating-manifold-valve.jpg' },
  '/hub/lg-gram-2026/ram-ssd-1sey4q': { src: '/images/editorial/gram.webp', illustration: true },
  '/hub/robot-vacuum-2026/troubleshoot-vtxdcs': { src: '/images/editorial/robot.webp', illustration: true },
  '/hub/galaxy-z-fold8/fold8-vs-ultra-reading-camera': { src: '/images/editorial/fold.webp', illustration: true },
  '/hub/humidifier/window-condensation-before-buying': { src: '/images/editorial/home-humidifier.webp', illustration: true },
  '/hub/galaxy-buds4/case-not-charging': { src: '/images/editorial/home-case.webp', illustration: true },
  '/hub/galaxy-buds4/buds4-vs-buds4-pro': { src: '/images/editorial/home-compare.webp', illustration: true },
  '/hub/galaxy-buds4/eartip-fit': { src: '/images/editorial/home-eartip.webp', illustration: true },
  '/hub/galaxy-buds4/with-iphone': { src: '/images/editorial/home-iphone.webp', illustration: true },
} satisfies Record<string, NonNullable<HomeGuide['image']>>

const dateFormat = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' })

export default function Page() {
  const allGuides = Object.entries(EDITORIAL_DOCUMENTS).flatMap(([hub, documents]) =>
    documents.map((document): HomeGuide => {
      const href = `/hub/${hub}/${document.slug}`
      const visual = editorialVisual(href)
      const discovery = DISCOVERY_CARDS[href]
      return {
        href,
        title: document.title,
        lead: document.lead ?? '',
        category: DISCOVERY_ROUTES.includes(href) ? '신박한 발견' : categories[hub] ?? '스마트폰',
        format: formats[document.format] ?? '가이드',
        image: featureImages[href as keyof typeof featureImages]
          ?? (visual ? { src: visual.src, illustration: true } : undefined)
          ?? (discovery ? { src: discovery.src } : undefined),
        updatedAt: document.updatedAt,
        updatedLabel: document.updatedAt ? dateFormat.format(new Date(document.updatedAt)) : undefined,
      }
    }),
  )
  const byHref = new Map(allGuides.map(guide => [guide.href, guide]))
  const featured = Object.entries(featureImages).flatMap(([href, image]) => {
    const guide = byHref.get(href)
    return guide ? [{ ...guide, image }] : []
  })
  const featuredPaths = new Set(featured.map(guide => guide.href))
  const guides = [...featured, ...allGuides.filter(guide => !featuredPaths.has(guide.href))]

  return <EditorialHome guides={guides} featured={featured} />
}
