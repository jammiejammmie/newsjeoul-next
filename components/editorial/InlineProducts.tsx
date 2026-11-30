import Image from 'next/image'
import Link from 'next/link'
import { affiliateProduct, productImage, COUPANG_DISCLOSURE } from '@/lib/affiliate-products'
import { findAffiliateSlot } from '@/lib/hubs'
import type { HubInlineProduct, HubPickRow, HubRelatedGuide } from '@/lib/hubs'
import './affiliate.css'

// 가이드 글 수익 동선(DEC-042 «거미줄»). 규칙 검사는 lib/hubs/affiliate-web.ts.
// - 상품마다 «왜 눌러야 하나» 1~2문장 바로 아래 카드 하나. 링크가 아직 없는 슬롯은 이유까지 통째로 숨긴다
//   (이유만 남은 문단·죽은 버튼 금지).
// - 고지 문구는 AffiliatePanel 과 같은 문장(lib/affiliate-products.ts COUPANG_DISCLOSURE)을 쓴다.

function live(slot: string) {
  const found = findAffiliateSlot(slot)
  return found?.entry.targetUrl ? found.entry : null
}

function priceLine(checkedAt?: string, price?: number) {
  if (!price) return null
  const day = checkedAt ? checkedAt.slice(0, 10) : null
  return `${price.toLocaleString('ko-KR')}원${day ? ` · ${day} 확인` : ''} · 가격은 바뀔 수 있어요`
}

export function InlineProducts({ items, showDisclosure }: { items: HubInlineProduct[]; showDisclosure: boolean }) {
  const rows = items.flatMap((it) => { const e = live(it.slot); return e ? [{ it, e }] : [] })
  if (!rows.length) return null
  return (
    <div className="inline-products">
      {showDisclosure && <p className="affiliate-disclosure inline-disclosure">광고 · {COUPANG_DISCLOSURE}</p>}
      {rows.map(({ it, e }) => {
        const p = affiliateProduct(e)
        const img = productImage(p)
        const price = priceLine(p?.checkedAt, p?.price)
        return (
          <div key={it.slot} id={`p-${it.slot}`} className="inline-product">
            <p className="inline-product-why">{it.why}</p>
            <a href={`/go/${it.slot}`} rel="sponsored nofollow noopener noreferrer" target="_blank" className="inline-product-card" data-affiliate-slot={it.slot}>
              {img && <span className="inline-product-photo"><Image src={img} alt={p?.name || e.label} width={160} height={160} unoptimized loading="lazy" referrerPolicy="no-referrer" /></span>}
              <span className="inline-product-copy">
                <span className="affiliate-label">광고 · 쿠팡 파트너스</span>
                <span className="inline-product-name">{p?.name || e.label}</span>
                {price && <span className="inline-product-price">{price}</span>}
              </span>
              <span className="inline-product-cta">쿠팡에서 옵션 보기 <span aria-hidden="true">↗</span></span>
            </a>
          </div>
        )
      })}
    </div>
  )
}

/** 상황별 추천표 — 칸마다 같은 글 안의 카드(#p-slot)로 잇는다. 카드가 화면에 없는 칸은 링크 없이 둔다. */
export function PickTable({ caption, rows }: { caption: string; rows: HubPickRow[] }) {
  return (
    <div className="pick-table-wrap">
      <table className="pick-table">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">이럴 때</th><th scope="col">먼저 할 것</th><th scope="col">같이 보면 좋은 것</th></tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const e = r.slot ? live(r.slot) : null
            return (
              <tr key={i}>
                <th scope="row">{r.situation}</th>
                <td data-label="먼저 할 것">{r.pick}</td>
                <td data-label="같이 보면 좋은 것">{e ? <a href={`#p-${r.slot}`}>{e.label} — 이유·가격 보기</a> : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function RelatedGuides({ items }: { items: HubRelatedGuide[] }) {
  if (!items.length) return null
  return (
    <section id="sec-related" className="related-guides" aria-label="함께 보면 좋은 가이드">
      <h2>함께 보면 좋은 가이드</h2>
      <ul>
        {items.map((g) => (
          <li key={g.href}><Link href={g.href} prefetch={false}>{g.title}</Link><span>{g.why}</span></li>
        ))}
      </ul>
    </section>
  )
}

/** 분석·비교 표(링크 없음). 첫 칸은 행 제목. */
export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="pick-table-wrap">
      <table className="pick-table">
        <caption>{caption}</caption>
        <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j} data-label={head[j] || undefined}>{c}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** 우리가 만든 도표·구매평 인용 카드 그림. */
export function BlockFigures({ items, priority = false }: { items: { src: string; alt: string; caption?: string; width: number; height: number }[]; priority?: boolean }) {
  return (
    <div className={`block-figures${items.length > 1 ? ' block-figures-grid' : ''}`}>
      {items.map((f) => (
        <figure key={f.src}>
          <Image src={f.src} alt={f.alt} width={f.width} height={f.height} unoptimized {...(priority ? { loading: 'eager' as const, fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />
          {f.caption && <figcaption>{f.caption}</figcaption>}
        </figure>
      ))}
    </div>
  )
}

/** 긴 기준 글 목차 — 필요한 칸으로 바로 이동. */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className="doc-toc" aria-label="이 글의 목차">
      <strong>이 글에서 바로 가기</strong>
      <ol>{items.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.label}</a></li>)}</ol>
    </nav>
  )
}
