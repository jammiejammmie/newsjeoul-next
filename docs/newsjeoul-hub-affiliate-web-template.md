# 가이드 글(/hub) 수익 동선 틀 — «거미줄» (DEC-042, 2026-11-30)

기준 글: `/hub/winter-heating/boiler-away-mode-vs-lower-temp` (lib/hubs/editorial/boiler-away-20261130.ts).
숫자 한 곳: `lib/hubs/affiliate-web-rules.json` · 빌드 검사: `lib/hubs/affiliate-web.ts`(어기면 빌드 실패) · 생성 뒤 거르기: `netlify/functions/generate-hub-documents-background.js keepValidProducts`.

## 글 하나에 들어가는 것
| 칸 | 규칙 | 데이터 자리 |
|---|---|---|
| 상품 카드 | 서로 다른 상품 5~10개, 같은 상품 두 번 금지 | `blocks[i].products[{slot, why}]` |
| 이유 문장 | 카드 바로 위 1~2문장(25~220자): 상황·조건·대체제·같이 보면 좋은 것. 과장 문구 금지 | `why` |
| 가격 확인일 | 카드에 쿠팡 스냅숏 가격과 확인 날짜 자동 표시(«가격은 바뀔 수 있어요») | `lib/hubs/coupang-snapshot.json` checkedAt |
| 상황별 추천표 | 칸마다 링크 — 단 같은 글 안 카드(#p-slot)로 잇는다(제휴 주소 반복 금지). 카드 없는 슬롯을 가리키면 실패 | `blocks[i].pickTable` |
| 함께 보면 좋은 가이드 | 글 끝 3~5개, 각각 «이럴 때» 이유 한 줄, 주소 중복 금지 | `relatedGuides` |
| 고지 | 첫 카드 칸에 쿠팡 파트너스 고지 한 번 + 카드마다 «광고 · 쿠팡 파트너스» | `COUPANG_DISCLOSURE`(lib/affiliate-products.ts) |
| 링크 속성 | 카드 `rel="sponsored nofollow noopener noreferrer"` | InlineProducts.tsx |

## 금지(빌드가 막음)
- 본문에 `/go/` 링크 직접 쓰기 — 카드 하나 = 이유 하나.
- 링크만 있는 문단.
- 이유 없는 카드(링크가 아직 없는 슬롯은 이유까지 통째로 숨김).
- 제휴 금지 허브(정책·지원금·신차, §8.3)에 카드 붙이기 — 그런 글은 생활 가이드 허브로 옮긴다(예: 보일러 글 energy-voucher → winter-heating).

## 상품 슬롯 만들기
1. 허브 파일 `affiliate.slots` 에 `{ slot, label, network: 'coupang', kind }` 한 줄(한 줄 형식 유지 — 갱신 스크립트 정규식).
2. `scripts/update-coupang-slots.js` SLOT_QUERIES 에 검색어·must·exclude. targetUrl 은 손으로 적지 않는다(매일 03:00 KST 워크플로가 채움, 수동 실행 `gh workflow run update-coupang-prices.yml --ref <브랜치>`).
3. 네이버 쇼핑커넥트(네쇼커) 링크는 아직 이 사이트에 발급·연결 경로가 없다 — 링크를 확보하면 network 칸을 늘려 같은 카드로 붙인다(지어낸 주소 금지).

## 자동 생성 문서
- `hub-targets.json` 이 링크가 채워진 슬롯 목록(affiliateSlots)을 내보내고, 생성 지시문이 그 안에서만 고르게 한다. 거른 뒤 5개 미만이면 카드를 전부 뺀다.
- 사람이 쓴 편집 글이 있는 항목은 생성 대상에서 뺀다(같은 글 AI 사본에 유료 호출 낭비 방지).
