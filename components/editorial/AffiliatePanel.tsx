import Image from 'next/image'
import { affiliateProduct, productImage, productPrompt, COUPANG_DISCLOSURE } from '@/lib/affiliate-products'
import { findAffiliateSlot } from '@/lib/hubs'
import type { HubAffiliateSlot } from '@/lib/hubs'
import type { AffiliatePlacement } from '@/lib/affiliate-placements'
import './affiliate.css'

export default function AffiliatePanel({ placement, fallback = [], title = '쿠팡에서 상품 보기', compact = false, position = 'bottom', showDisclosure = true, titleHeading: Title = 'strong' }: {
  placement: AffiliatePlacement | null
  fallback?: HubAffiliateSlot[]
  title?: string
  compact?: boolean
  position?: string
  showDisclosure?: boolean
  titleHeading?: 'strong' | 'h3'
}) {
  const candidates = placement
    ? placement.slots.flatMap(id => { const found = findAffiliateSlot(id); return found?.entry.targetUrl ? [found.entry] : [] })
    : fallback.filter(slot => slot.targetUrl)
  const slots = [...new Map(candidates.map(slot => [slot.slot, slot])).values()]
  if (!slots.length) return null
  return (
    <aside aria-label="쿠팡 파트너스 광고" data-affiliate-panel data-affiliate-position={position} className={`affiliate-panel${compact ? ' affiliate-compact' : ''}`}>
      <span className="affiliate-label">광고 · 쿠팡 파트너스</span>
      <Title className="affiliate-title">{title}</Title>
      {showDisclosure && <p className="affiliate-disclosure">{COUPANG_DISCLOSURE}</p>}
      {placement?.context && <p className="affiliate-context">{placement.context}</p>}
      <div className="affiliate-products">
        {slots.map(slot => {
          const product=affiliateProduct(slot), image=productImage(product), [eyebrow,reason,cta]=placement?.productPrompts?.[slot.slot] ?? productPrompt(slot.slot)
          return (
          <a key={slot.slot} href={`/go/${slot.slot}`} rel="sponsored nofollow noopener noreferrer" target="_blank" className="affiliate-product">
            {image && <div className="affiliate-product-photo"><Image src={image} alt={product?.name || slot.label} width={400} height={400} unoptimized loading="lazy" referrerPolicy="no-referrer" /></div>}
            <span className="affiliate-product-copy"><span className="affiliate-product-eyebrow">{eyebrow}</span><span className="affiliate-product-name">{product?.name || slot.label}</span><span className="affiliate-product-reason">{reason}</span></span>
            <span className="affiliate-cta">{cta} <span aria-hidden="true">↗</span></span>
          </a>
        )})}
      </div>
    </aside>
  )
}
