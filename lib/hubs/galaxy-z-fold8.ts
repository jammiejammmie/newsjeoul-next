import type { HubConfig } from './types'

// 파일럿 허브 1호 — 갤럭시 Z 폴드8 (설계서 §11 실행순서 3번의 5개 중 첫 번째)
//
// 콘텐츠 출처와 그 표기 원칙:
//  · 2026-08-10에 시안 값을 전부 걷어냈다. 이 허브는 노차장 시안(뉴스저울 홈.dc.html §4a)의
//    값을 그대로 쓰고 있었는데, 공식 스펙과 대조해 보니 출시일부터 틀려 있었다
//    (시안 7/18 / 실제 8/7). 그 틀린 날짜 위에 물량 차수·완판 시간·6주 가격 추이·3주 사용기가
//    쌓여 있었으므로 함께 지웠다. 지금 남아 있는 수치는 공식 스펙에서 확인한 것과
//    쿠팡 실거래가뿐이고, 확인하지 못한 항목(칩셋·방수등급·저장용량 라인업)은 비워뒀다.
//    근거 없는 값을 채워두는 것보다 칸이 비는 편이 낫다.
//  · 최신 소식은 시안의 더미가 아니라 articles 테이블을 실시간 조회한다(newsKeywords).
//    실측 결과 이 키워드로 실제 기사 7건이 잡힌다.
//  · 제휴 슬롯은 2026-08-10에 연결됐다. targetUrl은 손으로 적지 않고
//    scripts/update-coupang-slots.js가 쿠팡 검색 API 결과로 채운다 — 검증되지 않은 추적
//    URL을 임의로 만들어 넣지 않는다는 원칙(§8.1)은 그대로다. 링크를 갱신할 때도 스크립트를
//    다시 돌린다.
//
// 에버그린 가이드 목록의 href는 아직 문서를 쓰지 않았으므로 비워뒀다. 링크 없이 제목만
// 노출된다 — 존재하지 않는 URL로 보내면 404가 쌓이고 색인 품질이 떨어진다.
// 설계서 §3.3 기준 허브 1개당 최소 8편이 목표이고, 지금은 골격(16개 제목)만 세운 상태다.

export const galaxyZFold8: HubConfig = {
  slug: 'galaxy-z-fold8',
  kind: 'product',
  title: '갤럭시 Z 폴드8',
  breadcrumb: ['신제품·가전', '모바일'],
  category: '모바일',
  trackingNote: '제품 선택 가이드 · 과거 가격과 현재 판매 조건은 다를 수 있습니다',
  definition:
    '201g으로 폴드 시리즈 중 가장 가벼워졌습니다. 가격과 스펙부터 실제 사용 설정법과 자주 나는 오류까지, 폴드8에 관해 검색되는 것을 이 한 페이지에 모았습니다. 공식 자료와 사용자 리포트를 대조해 갱신합니다.',

  // 2026-08-10 전면 정정. 이 허브는 노차장 시안(뉴스저울 홈.dc.html §4a)의 값을 그대로
  // 옮겨온 상태였는데, 공식 스펙을 확인해 보니 **출시일부터 틀려 있었다**(시안 7월 18일 /
  // 실제 8월 7일). 물량 차수·완판 시간·지원금 같은 값은 근거를 찾을 수 없어 지웠다.
  // 확인된 것만 남긴다는 원칙이 화면에 보이는 수치에도 그대로 적용된다 —
  // 틀린 값을 채워두는 것보다 칸이 비는 편이 낫다.
  stats: [
    { label: '과거 참고가', value: '238만원', note: '쿠팡 기준 · 08.10' },
    { label: '국내 출시', value: '8월 7일', note: '언팩 7월 22일' },
    { label: '무게', value: '201g', note: '폴드 시리즈 최경량', emphasis: true },
    { label: '배터리', value: '4,800mAh' },
  ],

  // 이 셋은 제품이 아니라 **허브 페이지**의 갱신 메타다(hubs 테이블이 정본, 아래는 폴백).
  // createdAt은 페이지를 만든 날이므로 제품 출시일(8/7)과 다르다 — 파일럿 1호로 7월 18일에
  // 만들었고 DB의 created_at도 그 값이다. 잠깐 8/7로 바꿨다가 되돌렸다.
  createdAt: '2026-07-18',
  updatedAtFallback: '2026-08-10',
  updateCountFallback: 15,

  // 실측으로 검증한 키워드 조합(articles 제목 기준 7건 매칭).
  // 'Z8'은 시리즈 통칭으로 기사에 자주 쓰이므로 함께 넣는다.
  newsKeywords: ['갤럭시 Z 폴드8', '갤럭시Z폴드8', '갤럭시 Z8', '폴드8', 'Z폴드8', '갤폴드8'],

  // trend 제거(2026-08-10). 6주치 가격 추이가 들어 있었지만 전부 시안 값이었고, 출시일이
  // 8월 7일이므로 6월 30일부터의 가격 곡선은 애초에 존재할 수 없는 데이터였다.
  // 수집이 실제로 쌓이면 그때 되살린다 — trend는 선택 항목이라 없으면 섹션과 목차에서
  // 함께 숨는다(app/hub/[slug]/page.tsx).
  verdict:
    '출시된 지 얼마 되지 않아 가격 흐름을 판단할 이력이 아직 없습니다. 다만 201g으로 시리즈에서 가장 가벼워진 것은 분명한 변화라, 무게 때문에 폴더블을 미뤄왔다면 지금이 다시 볼 시점입니다.',

  // updatedAt 제거(2026-08-10). 목록에 "· 8/02 갱신"이 붙어 있었는데 시안에서 넘어온
  // 값이다. 실제 갱신일은 hub_documents의 updated_at을 쓰므로(getHubDocuments) 여기에
  // 손으로 적어둘 이유가 없다.
  //
  // 제목은 딱 하나만 바꿨다. 이 허브는 이미 16편이 전부 생성돼 있어서(실측), 제목을 고치면
  // 그 문서가 목록에서 끊어져 고아가 된다 — 문서 slug가 제목에서 나오기 때문이다.
  // 그래서 '4차 물량 오픈, 실패 안 하는 준비 순서'만 교체했다. 확인되지 않은 물량 차수를
  // 전제로 한 제목이라, 그 본문은 이미 없는 사실을 쓰고 있을 가능성이 높다(정리 대상).
  evergreen: {
    howto: {
      label: '사용법·설정',
      items: [
        // 이 slug만 해시형 그대로다. 검색 성과가 나는 유일한 문서라 URL을 바꾸지 않았다
        // (lib/hubs/doc-slug-renames.ts 주석 참고).
        { title: '폴드8 멀티윈도우 3분할 설정하는 법', slug: '8-3-dw76cz' },
        // 2026-08-12: 처음에는 '화면분할 방법'·'멀티 앱 설정법'·'멀티태스킹 완전 정복' 셋을 넣고
        // intent로 범위를 갈랐는데, 생성된 셋이 앱 페어·분할 절차를 그대로 반복했다.
        // ※ 당시엔 "경계를 줘도 수렴한다"고 판단했으나 **그 근거는 틀렸다** — 같은 날 늦게
        //   collectTargets가 intent를 targets에 담지 않는 버그가 발견됐다(항상 undefined였다).
        //   즉 범위 지시는 모델에 닿은 적이 없었다. 그래도 합치는 결정은 유지한다: 세 제목이
        //   한 주제라는 사실은 배선과 무관하고, 이미 301이 걸려 색인이 옮겨가는 중이라
        //   되돌리면 그 신호가 흔들린다. 되살릴 이유가 생기면 그때는 intent가 실제로 작동한다.
        // 나머지 둘은 여기로 301을 걸었다(lib/hubs/doc-slug-renames.ts).
        // 위 3분할 문서와의 경계만 유지한다 — 그쪽은 이 허브에서 유일하게 검색 성과가 나는 페이지다.
        {
          title: '폴드8 멀티태스킹 완전 정복',
          slug: 'multitasking-guide',
          intent: '폴드8에서 여러 앱을 동시에 쓰는 방법 전체를 한 문서에 담는다 — 2분할 실행과 해제, '
            + '창 비율 조절, 앱 페어 저장, 팝업 창, 작업표시줄, 플렉스 모드, 창 사이 끌어 옮기기, '
            + '분할이 안 되는 앱 대처까지. 다만 **세 개로 나누는 3분할의 단계별 절차는 쓰지 마라** — '
            + '그건 별도 문서(멀티윈도우 3분할 설정하는 법)가 다루므로 "3분할은 별도 문서 참고"로 '
            + '한 줄만 언급하고 넘어가라. 설정 경로는 One UI 버전에 따라 다를 수 있으니 확실하지 '
            + '않으면 단정하지 말고 설정 검색으로 찾으라고 안내해라.',
        },
        // 2026-08-12 롱테일 후보 ★ 3건(docs/newsjeoul-hub-longtail-candidates.md)
        { title: 'DeX로 모니터에 연결해 PC처럼 쓰는 설정', slug: 'dex-monitor' },
        { title: '배터리 보호 85% 제한, 언제 켜고 언제 끄나', slug: 'battery-protect-85' },
        { title: '통화 녹음 자동 저장 설정과 저장 위치', slug: 'call-recording' },
        { title: 'S펜 없이 필기 앱 쓰는 최적 조합', slug: 'note-apps-without-spen' },
        { title: '배터리 하루 버티게 만드는 설정 7가지', slug: 'battery-all-day' },
        { title: '전작에서 데이터 통째로 옮기는 순서', slug: 'data-transfer' },
      ],
    },
    troubleshoot: {
      label: '오류 해결',
      items: [
        { title: '화면 중앙 주름에 터치가 안 될 때', slug: 'crease-touch-dead' },
        { title: '무선 충전이 갑자기 끊기는 3가지 원인', slug: 'wireless-charging-drops' },
        { title: '앱이 접힌 화면에서 강제 종료될 때', slug: 'app-crash-folded' },
        { title: '갤럭시 Z 폴드8 자가진단: 화면·터치 이상, A/S 전에 확인할 것', slug: 'self-check-before-service' },
      ],
    },
    compare: {
      label: '비교',
      items: [
        { title: '폴드8 vs 폴드7, 더 낼 가치가 있나', slug: 'fold8-vs-fold7' },
        { title: '폴더블 3사 스펙 비교표', slug: 'foldable-spec-table', badge: '표' },
        { title: '통신사 3사 실구매가 계산기', slug: 'carrier-price-compare', badge: '계산' },
        { title: '중고 시세와 보상판매, 뭐가 이득인가', slug: 'resale-vs-tradein' },
      ],
    },
    buying: {
      label: '구매 가이드',
      items: [
        { title: '저장용량, 어느 구성이 맞나', slug: 'storage-choice' },
        { title: '지원금 vs 선택약정, 24개월 총액 비교', slug: 'subsidy-vs-contract' },
        { title: '케이스·필름 실제로 쓸 만한 것만', slug: 'case-and-film-picks' },
        { title: '45W 충전기, 기존 25W를 바꿔야 할까?', slug: '45w-charger-pps-cable' },
        { title: '개통 첫날 해두면 편한 8가지', slug: 'first-day-setup' },
      ],
    },
  },

  specsTitle: '스펙',
  // 2026-08-10 공식 스펙으로 교체. 이전 값은 시안이라 대부분 실제와 달랐다
  // (무게 229g→201g, 배터리 4,600→4,800mAh, 카메라 200MP 구성→50MP 두 개, 출시일 7/18→8/7).
  // 칩셋·방수등급·저장용량 라인업은 이번 조사에서 확인하지 못해 아예 뺐다 —
  // 확인되지 않은 항목은 적지 않는다.
  specs: [
    { label: '메인 디스플레이', value: '193.2mm (대각선)' },
    { label: '커버 디스플레이', value: '138.4mm (대각선)' },
    { label: '무게', value: '201g — 폴드 시리즈 중 가장 가볍다' },
    { label: '배터리', value: '4,800mAh' },
    { label: '카메라', value: '50MP 광각 + 50MP 초광각' },
    { label: '모델명', value: 'SM-F971N' },
    { label: '출시일', value: '2026년 8월 7일' },
  ],

  // 2026-08-10 재작성. 이전 답변들은 존재하지 않는 물량 차수와 가격 이력(6주간 16만원 하락,
  // 3주 사용기)을 근거로 쓰고 있었다 — 출시가 8월 7일이라 성립할 수 없는 이야기였다.
  // 지금 확인된 사실만으로 답할 수 있는 질문으로 바꿨다.
  faq: [
    {
      q: '전작보다 가벼워졌나요?',
      a: '201g으로 폴드 시리즈 중 가장 가볍습니다. 접었을 때의 두께와 무게가 폴더블 선택을 미루는 가장 큰 이유였던 만큼, 이번 세대에서 가장 뚜렷하게 달라진 부분입니다.',
    },
    {
      q: '카메라 구성이 어떻게 되나요?',
      a: '50MP 광각과 50MP 초광각입니다. 두 카메라가 같은 화소로 맞춰져 있어 광각과 초광각을 오갈 때 화질 차이가 덜합니다.',
    },
    {
      q: '배터리는 얼마나 되나요?',
      a: '4,800mAh입니다. 실사용 지속 시간은 화면을 얼마나 펼쳐 쓰는지에 따라 크게 갈리므로, 설정으로 줄일 수 있는 부분을 따로 정리했습니다.',
    },
    {
      q: '지금 사야 하나요, 기다려야 하나요?',
      a: '8월 7일 출시라 아직 가격이 움직이지 않았습니다. 이 페이지의 가격은 매일 갱신되므로, 급하지 않다면 첫 인하 시점을 확인하는 편을 권합니다.',
    },
  ],

  // 2026-08-10 정리. 이전 6줄은 전부 근거를 찾을 수 없는 시안 값이었고, 심지어 실제
  // 출시일(8/7)보다 앞선 날짜에 "2차 물량 오픈"·"힌지 논란" 같은 사건이 적혀 있었다.
  // 확인된 두 줄만 남긴다.
  timelineTitle: '이 제품이 지나온 일',
  timeline: [
    { date: '2026-08-07', text: '국내 정식 출시' },
    { date: '2026-07-22', text: '런던 갤럭시 언팩에서 공개' },
  ],

  // 가전·모바일은 종합몰 제휴 허용 카테고리(§8.3).
  // 2026-08-10 슬롯 재정의. 이전에는 4개 슬롯이 전부 targetUrl 없이 비어 있었고
  // (/go/fold8-*이 전부 404 안내를 반환하고 있었다), 그중 'fold8-spen'은 채울 수가 없었다 —
  // 쿠팡에 폴드8 전용 S펜이 없다(실측: 검색 결과가 전부 폴드3~7 호환품이다). 없는 상품을
  // "폴드8 전용"이라는 라벨로 걸면 독자를 속이는 셈이라, 실재하는 보호필름으로 바꿨다.
  // 나머지 신규 허브와 같은 레이어 구성이 된다: 본체 / 주변기기 / 소모품·보호.
  // targetUrl은 scripts/update-coupang-slots.js가 채운다(수동 입력 금지).
  affiliate: {
    allowed: true,
    slots: [
      { slot: 'fold8-body', label: '갤럭시 Z 폴드8 자급제', network: 'coupang', kind: 'device', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9640170508&itemId=28803754028&vendorItemId=95739034494&traceid=V0-153-cc91bad335e9984e&requestid=20261011060703658119627464&token=31850C%7CGM&pt=0&slot=1' },
      { slot: 'fold8-case', label: '폴드8 힌지보호 케이스', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9055834287&itemId=28695142348&vendorItemId=95636349613&traceid=V0-153-f2f4c5c5f83de82a&clickBeacon=f89fcb70-056e-11f2-b8c2-6f2ded908108%7E3&requestid=20270101080737635254540006&token=31850C%7CMIXED&pt=1&slot=2' },
      { slot: 'fold8-charger', label: '45W 고속 충전기', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9769411511&itemId=29241313092&vendorItemId=92235791752&traceid=V0-153-bcac8dd495498b51&clickBeacon=0aa8e4d0-0639-11f2-914e-5ab993081daf%7E3&requestid=20270102081406263189884959&token=31850C%7CMIXED&pt=1&slot=1' },
      { slot: 'fold8-film', label: '폴드8 보호필름', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9651315124&itemId=28847170420&vendorItemId=95781243177&traceid=V0-153-572e32342187357b&clickBeacon=f97d3320-056e-11f2-9aeb-fe8157741e00%7E3&requestid=20270101080739133116400247&token=31850C%7CMIXED&pt=1&slot=5' },
    ],
  },

  editor: {
    name: '노정민',
    beat: '모바일·가전',
    statement: '제조사 공식 스펙, 판매 데이터, 사용자 리뷰를 종합 분석합니다',
    hubCount: 7,
  },

  // 2026-08-10: 플립8·S25 울트라·아이폰 17 프로·버즈4 허브가 실제로 생겨 링크가 살아났다.
  // 아직 없는 허브(워치8·One UI·요금제)는 그대로 둔다 — 화면에서 '준비 중'으로 표시되고
  // 링크는 걸리지 않으므로 404가 생기지 않는다.
  related: [
    { title: '갤럭시 Z 플립8', slug: 'galaxy-z-flip8' },
    { title: '갤럭시 S25 울트라', slug: 'galaxy-s25-ultra' },
    { title: '아이폰 17 프로', slug: 'iphone-17-pro' },
    { title: '갤럭시 버즈4', slug: 'galaxy-buds4' },
    { title: '갤럭시 워치8', slug: 'galaxy-watch8', guideCount: 9 },
    { title: '통신사 요금제', slug: 'mobile-plans', guideCount: 26 },
  ],

  tags: ['폴드8가격', '폴드8사용법', '폴드8오류', '폴더블비교', '자급제', '지원금'],

  schema: {
    brand: 'Samsung',
    price: 2050200,
    currency: 'KRW',
    releaseDate: '2026-08-07',
  },
}
