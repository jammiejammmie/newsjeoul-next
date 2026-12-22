import { EDITORIAL_DOCUMENTS } from './index'
import type { SearchResult } from '@/lib/search'

// Keep exact matches first and expand only common, unambiguous guide queries.
const GUIDE_QUERY_ALIASES = new Map<string, readonly string[]>([
  ['버즈4프로', ['버즈4', '프로']],
  ['멜론스트리밍라이트', ['멜론', '스트리밍', '라이트']],
  ['가족계정', ['가족', '계정']],
])

/** Local source-checked documents remain searchable without a database connection. */
export function searchEditorialDocuments(query: string, limit = 20): SearchResult[] {
  const words = query.normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const expanded = words.flatMap(word => GUIDE_QUERY_ALIASES.get(word) ?? [word])
  const guides = Object.entries(EDITORIAL_DOCUMENTS).flatMap(([hub,docs]) => docs
    .flatMap(doc => {
      const text = `${hub} ${doc.title} ${doc.lead ?? ''} ${doc.blocks.map(b => `${b.heading} ${b.content}`).join(' ')}`.normalize('NFKC').toLocaleLowerCase()
      const exact = words.every(word => text.includes(word))
      if (!exact && !expanded.every(word => text.includes(word))) return []
      const result = { type: 'guide' as const, slug: `${hub}/${doc.slug}`, name: doc.title, summary: doc.lead, brief: false }
      return [{ exact, result }]
    }))
  return [...guides.filter(g => g.exact), ...guides.filter(g => !g.exact)]
    .slice(0, Math.max(0, limit))
    .map(g => g.result)
}
