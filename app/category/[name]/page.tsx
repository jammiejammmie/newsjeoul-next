import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTopicsByCategory, isBriefTopic } from '@/lib/topics'
import { categoryIcon } from '@/lib/icons'
import BriefBadge from '@/components/BriefBadge'
import '../../../components/editorial/editorial.css'
import '../../discoveries/list.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params
  const category = decodeURIComponent(name)
  return {
    title: `${category} 이슈 — 뉴스저울`,
    description: `뉴스저울이 추적 중인 ${category} 분야 이슈 목록입니다.`,
    alternates: { canonical: `https://newsjeoul.co.kr/category/${encodeURIComponent(name)}` },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const category = decodeURIComponent(name)
  const topics = await getTopicsByCategory(category, 50)
  if (!topics.length) notFound()

  const icon = categoryIcon(category)

  return (
    <div className="nj-home-wrap nj-home-content nj-list">
      <nav className="nj-list-crumb" aria-label="현재 위치">
        <Link href="/">홈</Link><span aria-hidden="true">›</span>
        <Link href="/topic">이슈</Link><span aria-hidden="true">›</span><span aria-current="page">{category}</span>
      </nav>

      <header className="nj-list-header">
        <h1><span aria-hidden="true">{icon}</span> {category} 이슈</h1>
        <p className="nj-list-lead">뉴스저울이 추적 중인 {category} 분야 이슈 {topics.length}개를 살펴보세요.</p>
        <p className="nj-home-disclosure">뉴스저울의 일부 가이드에는 쿠팡 파트너스 링크가 있으며, 이를 통해 구매하면 일정액의 수수료를 받습니다.</p>
      </header>

      <nav className="nj-list-toc" aria-label="목차">
        <ol>
          <li><a href="#category-summary">주요 이슈 요약</a></li>
          <li><a href="#category-topics">이슈 목록</a></li>
        </ol>
      </nav>

      <section className="nj-list-section" id="category-summary" aria-labelledby="category-summary-title">
        <h2 id="category-summary-title">주요 이슈 요약</h2>
        <table className="nj-list-table">
          <thead><tr><th scope="col">이슈</th><th scope="col">요약</th></tr></thead>
          <tbody>
            {topics.slice(0, 3).map(topic => (
              <tr key={topic.id}>
                <th scope="row"><Link href={`/topic/${topic.slug}`}>{topic.name}</Link></th>
                <td>{topic.summary || topic.description || '상세에서 확인'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="nj-list-section" id="category-topics" aria-labelledby="category-topics-title">
        <h2 id="category-topics-title">이슈 목록 <span>{topics.length}개</span></h2>
        <ul className="nj-list-grid">
          {topics.map(topic => (
            <li key={topic.id}>
              <Link href={`/topic/${topic.slug}`} className="nj-home-guide nj-list-card">
                <div className="nj-home-guide-art nj-list-art nj-list-topic-art">
                  <span aria-hidden="true">{icon}</span>
                </div>
                <div className="nj-home-guide-copy">
                  <div className="nj-list-card-labels">
                    <span className="nj-home-guide-format">{category}</span>
                    {isBriefTopic(topic) && <BriefBadge size="sm" />}
                  </div>
                  <h3>{topic.name}</h3>
                  {(topic.summary || topic.description) && <p>{topic.summary || topic.description}</p>}
                  <span className="nj-list-card-link" aria-hidden="true">이슈 읽기 →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
