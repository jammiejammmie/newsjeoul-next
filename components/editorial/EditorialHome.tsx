'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import CostCompare from './CostCompare'
import './editorial.css'

export type HomeGuide = {
  href: string
  title: string
  lead: string
  category: string
  format: string
  image?: { src: string; illustration?: boolean }
  updatedAt?: string
  updatedLabel?: string
}

type FeaturedGuide = HomeGuide & { image: NonNullable<HomeGuide['image']> }

const INITIAL_COUNT = 10

function FeaturedCarousel({ guides }: { guides: FeaturedGuide[] }) {
  const track = useRef<HTMLUListElement>(null)
  const [position, setPosition] = useState({ first: 1, atStart: true, atEnd: false })

  useEffect(() => {
    const list = track.current
    if (!list) return

    function updatePosition() {
      if (!list) return
      const itemWidth = list.children[1]?.getBoundingClientRect().left
      const firstLeft = list.firstElementChild?.getBoundingClientRect().left
      const step = itemWidth !== undefined && firstLeft !== undefined ? itemWidth - firstLeft : 0
      setPosition({
        first: step > 0 ? Math.floor((list.scrollLeft + 1) / step) + 1 : 1,
        atStart: list.scrollLeft < 1,
        atEnd: list.scrollWidth - list.clientWidth - list.scrollLeft < 2,
      })
    }

    const observer = new ResizeObserver(updatePosition)
    observer.observe(list)
    list.addEventListener('scroll', updatePosition, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', updatePosition)
    }
  }, [])

  function move(direction: number) {
    const list = track.current
    const first = list?.firstElementChild
    const second = first?.nextElementSibling
    if (!list || !first || !second) return

    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left
    const distance = list.scrollLeft / step
    const next = direction > 0 ? Math.floor(distance + 0.005) + 1 : Math.ceil(distance - 0.005) - 1
    list.scrollTo({ left: next * step })
  }

  return (
    <section className="nj-featured" aria-label="대표 가이드">
      <ul className="nj-featured-track" id="featured-guides" ref={track}>
        {guides.map((guide, index) => (
          <li key={guide.href}>
            <Link href={guide.href} className="nj-featured-card">
              <Image src={guide.image.src} alt="" fill sizes="(max-width: 760px) 85vw, 315px" unoptimized
                loading={index === 0 ? 'eager' : 'lazy'} />
              {guide.image.illustration && <span className="nj-featured-credit">AI 재현 이미지</span>}
              <div className="nj-featured-copy">
                <span>{guide.category} · {guide.format}</span>
                <h2>{guide.title}</h2>
                <p>{guide.lead}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <span className="nj-featured-position" aria-live="polite" aria-atomic="true">
        <span className="sr-only">첫 번째로 보이는 가이드 위치 </span>{position.first} / {guides.length}
      </span>
      <button className="nj-featured-prev" type="button" aria-controls="featured-guides"
        aria-label="이전 대표 가이드" disabled={position.atStart} onClick={() => move(-1)}>‹</button>
      <button className="nj-featured-next" type="button" aria-controls="featured-guides"
        aria-label="다음 대표 가이드" disabled={position.atEnd} onClick={() => move(1)}>›</button>
    </section>
  )
}

export default function EditorialHome({ guides, featured }: {
  guides: HomeGuide[]
  featured: FeaturedGuide[]
}) {
  const [category, setCategory] = useState('전체')
  const [limit, setLimit] = useState(INITIAL_COUNT)
  const categories = Array.from(new Set(guides.map(guide => guide.category)))
  const filtered = category === '전체' ? guides : guides.filter(guide => guide.category === category)

  return (
    <div className="nj-home-content nj-home-wrap">
      <FeaturedCarousel guides={featured} />
      <p className="nj-home-disclosure">쿠팡 파트너스 링크로 구매 시 일정액의 수수료를 받습니다.</p>

      <section id="guides" className="nj-home-guides" aria-labelledby="home-guides-title">
        <div className="nj-home-guides-heading">
          <h2 id="home-guides-title">많이 읽은 가이드</h2>
          <p>자주 마주치는 생활·디지털 질문을 편집부가 골랐습니다.</p>
        </div>
        <div className="nj-home-filters" role="group" aria-label="가이드 분야">
          {['전체', ...categories].map(label => (
            <button key={label} type="button" aria-pressed={category === label} onClick={() => {
              setCategory(label)
              setLimit(INITIAL_COUNT)
            }}>{label}</button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">{filtered.length}개 중 {Math.min(limit, filtered.length)}개 표시</p>
        <ol className="nj-home-grid" aria-label={`${category} 가이드`}>
          {filtered.slice(0, limit).map((guide, index) => (
            <li key={guide.href}>
              <Link href={guide.href} className="nj-home-guide">
                <div className="nj-home-guide-art">
                  {guide.image ? <Image src={guide.image.src} alt="" fill sizes="(max-width: 760px) 45vw, 207px" unoptimized />
                    : <span className="nj-home-guide-placeholder" aria-hidden="true">{guide.category}</span>}
                  <span className="nj-home-guide-number" aria-hidden="true">{index + 1}</span>
                  {guide.image?.illustration && <span className="nj-home-guide-credit">AI 재현</span>}
                </div>
                <div className="nj-home-guide-copy">
                  <p className="nj-home-guide-category">{guide.category}</p>
                  <h3>{guide.title}</h3>
                  <span className="nj-home-guide-format">{guide.format}</span>
                  {guide.updatedAt && <time dateTime={guide.updatedAt}>{guide.updatedLabel} 업데이트</time>}
                </div>
              </Link>
            </li>
          ))}
        </ol>
        {filtered.length > limit && (
          <button className="nj-home-more-guides" type="button" onClick={() => setLimit(limit + INITIAL_COUNT)}>가이드 더 보기</button>
        )}
      </section>

      <section className="nj-home-intro" aria-labelledby="home-title">
        <div>
          <h1 id="home-title">알고 고르면,<br /><mark>달라집니다.</mark></h1>
          <p>고장 해결부터 수리·교체 비교까지. 뉴스저울은 공식 자료를 바탕으로 필요한 선택을 돕습니다.</p>
          <Link href="/about" className="nj-home-cta">뉴스저울 소개 <span aria-hidden="true">→</span></Link>
        </div>
        <dl className="nj-home-stats">
          <div><dt>가이드</dt><dd>{guides.length}</dd></div>
          <div><dt>생활·디지털 분야</dt><dd>{categories.length}</dd></div>
          <div><dt>대표 가이드</dt><dd>{featured.length}</dd></div>
          <div><dt>비교 가이드</dt><dd>{guides.filter(guide => guide.format === '비교').length}</dd></div>
        </dl>
        <details className="nj-home-cost">
          <summary>수리·교체 비용 계산기</summary>
          <CostCompare />
        </details>
      </section>
    </div>
  )
}
