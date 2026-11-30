import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

// 문의 양식 수신부(2026-11-30 · DEC-040). Netlify Forms(대시보드 설정이 필요) 대신 Supabase 에 저장한다.
//
// 왜 anon 키인가: contact_messages 는 anon 에게 INSERT 만 열고 SELECT 는 막았다
// (supabase/contact_messages_migration.sql). 넣기만 하면 되므로 RLS 를 우회하는 service key 가 필요 없다.
// 검증은 여기서 먼저 하고, DB 도 같은 한도(길이·메일 형식·같은 IP 분당 3건)를 다시 건다.

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i
const LIMITS = { name: 60, email: 254, bodyMin: 5, bodyMax: 4000 }

function clientIp(req: Request): string {
  const h = req.headers
  return (
    h.get('x-nf-client-connection-ip') ||
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown'
  )
}

// 원래 IP 는 저장하지 않는다 — 날짜와 섞은 해시만(분당 제한용, 날이 바뀌면 이어지지 않음).
function ipHash(ip: string): string {
  const day = new Date().toISOString().slice(0, 10)
  return createHash('sha256').update(`newsjeoul-contact|${day}|${ip}`).digest('hex')
}

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status })
}

export async function POST(req: Request) {
  let raw: any
  try {
    raw = await req.json()
  } catch {
    return bad('요청 형식이 올바르지 않습니다.')
  }

  // honeypot: 사람 눈에 안 보이는 칸이 채워졌으면 봇이다. 성공처럼 답하고 저장하지 않는다.
  if (typeof raw?.website === 'string' && raw.website.trim() !== '') {
    return NextResponse.json({ ok: true })
  }

  const name = typeof raw?.name === 'string' ? raw.name.trim() : ''
  const email = typeof raw?.email === 'string' ? raw.email.trim() : ''
  const body = typeof raw?.message === 'string' ? raw.message.trim() : ''

  if (name.length > LIMITS.name) return bad(`이름은 ${LIMITS.name}자까지 적을 수 있습니다.`)
  if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) return bad('답장 받을 메일 주소를 확인해 주세요.')
  if (body.length < LIMITS.bodyMin) return bad(`내용을 ${LIMITS.bodyMin}자 이상 적어 주세요.`)
  if (body.length > LIMITS.bodyMax) return bad(`내용은 ${LIMITS.bodyMax}자까지 보낼 수 있습니다.`)

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anon) {
    console.error('문의 저장 실패: Supabase 환경변수 없음')
    return bad('문의 기능이 아직 설정되지 않았습니다.', 503)
  }

  try {
    const supabase = createClient(url, anon, { auth: { persistSession: false } })
    const { error } = await supabase
      .from('contact_messages')
      .insert({ name: name || null, reply_email: email, body, ip_hash: ipHash(clientIp(req)) })
    if (error) {
      if (error.code === 'P0429' || /rate_limited/.test(error.message)) {
        return bad('잠시 뒤 다시 보내 주세요(1분에 3건까지).', 429)
      }
      if (['PGRST205', '42P01', 'PGRST204'].includes(error.code ?? '')) {
        console.error('문의 저장 실패: contact_messages 미적용 — supabase/contact_messages_migration.sql 실행 필요:', error.code)
        return bad('문의 기능이 아직 설정되지 않았습니다.', 503)
      }
      console.error('문의 저장 실패:', error.code, error.message)
      return bad('잠시 뒤 다시 시도해 주세요.', 500)
    }
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error('문의 예외:', e?.message)
    return bad('잠시 뒤 다시 시도해 주세요.', 500)
  }
}
