'use client'

import { useState } from 'react'

// 문의 양식(2026-11-30 · DEC-040) — /api/contact 가 검증 뒤 Supabase contact_messages 에 저장한다.
// 읽기는 운영자가 scripts/contact_inbox.mjs 로. 개인정보처리방침 «문의 양식» 항목과 함께 고친다.
const field: React.CSSProperties = {
  width: '100%', padding: '11px 12px', fontSize: 15, border: '1px solid var(--border)', borderRadius: 10,
  background: 'var(--card)', color: 'var(--text)', fontFamily: 'inherit',
}

export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [errMsg, setErrMsg] = useState('')

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    const data = new FormData(e.currentTarget)
    const payload = Object.fromEntries(['name', 'email', 'message', 'website'].map((k) => [k, String(data.get(k) ?? '')]))
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json?.ok) { setState('done'); return }
      setErrMsg(json?.error || '')
      setState('error')
    } catch {
      setErrMsg('')
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div role="status" style={{ padding: '20px 18px', borderRadius: 12, background: 'var(--card)', border: '1px solid var(--border)' }}>
        <p style={{ fontSize: 17, fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>접수됐습니다</p>
        <p style={{ fontSize: 14.5, color: 'var(--text2)', lineHeight: 1.7 }}>보내 주신 내용을 확인한 뒤, 적어 주신 메일 주소로 답장드리겠습니다.</p>
      </div>
    )
  }

  return (
    <form name="contact" method="POST" action="/api/contact" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14, margin: '8px 0 20px' }}>
      <p hidden aria-hidden="true"><label>비워 두세요 <input name="website" tabIndex={-1} autoComplete="off" /></label></p>
      <label style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
        이름 <span style={{ fontWeight: 500, color: 'var(--muted)' }}>(선택)</span>
        <input name="name" maxLength={60} autoComplete="name" style={{ ...field, marginTop: 6 }} />
      </label>
      <label style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
        답장 받을 메일
        <input name="email" type="email" required maxLength={254} autoComplete="email" style={{ ...field, marginTop: 6 }} />
      </label>
      <label style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
        내용
        <textarea name="message" required rows={6} minLength={5} maxLength={4000} placeholder="오류 신고라면 글 주소와 틀린 부분, 근거 자료 링크를 함께 적어 주세요." style={{ ...field, marginTop: 6, resize: 'vertical' }} />
      </label>
      <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6 }}>
        보낸 메일 주소와 내용은 답변에만 쓰고, 접수일로부터 6개월이 지나면 삭제합니다(<a href="/privacy" style={{ color: 'var(--muted)' }}>개인정보처리방침</a>).
      </p>
      <button type="submit" disabled={state === 'sending'} className="nj-btn-primary" style={{ alignSelf: 'flex-start', padding: '11px 20px', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
        {state === 'sending' ? '보내는 중…' : '보내기'}
      </button>
      {state === 'error' && <p role="alert" style={{ fontSize: 13.5, color: 'var(--accent)' }}>{errMsg || '보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.'}</p>}
    </form>
  )
}
