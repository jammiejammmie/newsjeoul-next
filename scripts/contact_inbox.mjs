// 최근 문의 보기(2026-11-30 · DEC-040). contact_messages 는 anon 이 읽을 수 없어 service_role 키로만 읽는다.
//
//   node scripts/contact_inbox.mjs            # 최근 20건
//   node scripts/contact_inbox.mjs 50         # 최근 50건
//
// 키는 .env.local 의 SUPABASE_SERVICE_KEY(또는 환경변수)에서만 읽고, 화면·로그에 절대 찍지 않는다.
// .env.local 은 .gitignore 대상 — 키를 이 파일이나 다른 파일에 적지 않는다.
import { readFileSync, existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

function loadEnv() {
  const env = { ...process.env }
  const p = new URL('../.env.local', import.meta.url)
  if (existsSync(p)) {
    for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m && !env[m[1]]) env[m[1]] = m[2]
    }
  }
  return env
}

const env = loadEnv()
const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL
const key = env.SUPABASE_SERVICE_KEY
if (!url || !key) {
  console.error('SUPABASE_SERVICE_KEY(또는 URL)가 없습니다 — .env.local 에 넣거나 환경변수로 주세요(값은 출력하지 않음).')
  process.exit(2)
}

const limit = Math.min(Math.max(parseInt(process.argv[2] || '20', 10) || 20, 1), 500)
const supabase = createClient(url, key, { auth: { persistSession: false } })
const { data, error } = await supabase
  .from('contact_messages')
  .select('id, created_at, name, reply_email, body')
  .order('created_at', { ascending: false })
  .limit(limit)

if (error) {
  console.error('읽기 실패:', error.code, error.message)
  process.exit(1)
}

console.log(`최근 문의 ${data.length}건`)
for (const m of data) {
  const when = new Date(m.created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
  console.log('─'.repeat(60))
  console.log(`${when} · ${m.name || '(이름 없음)'} <${m.reply_email}> · ${m.id}`)
  console.log(m.body)
}
