import type { HubConfig } from './types'

// 겨울 난방 허브(2026-11-30 · DEC-042). 보일러 외출모드 기준 글은 지원금(에너지바우처, 제휴 금지 §8.3)이
// 아니라 생활 난방 가이드라 이곳으로 둔다. 슬롯 targetUrl 은 scripts/update-coupang-slots.js 가 채운다(손으로 적지 않음).
export const winterHeating: HubConfig = {
  slug: 'winter-heating', kind: 'product', title: '겨울 난방', breadcrumb: ['생활', '겨울나기'], category: '생활가전',
  definition: '보일러 외출모드·온도 설정·외풍 막기·동파 대비처럼 겨울 난방비와 집 관리를 공식 안내 기준으로 정리한 생활 가이드입니다.',
  trackingNote: '2026-11-30 정부·제조사·한국지역난방공사 안내 확인',
  stats: [{label:'온도 1℃',value:'약 7%',note:'에너지 소비 차이(정부 안내)'},{label:'짧은 외출',value:'2~3℃ ↓',note:'끄지 말고 낮추기'},{label:'지역난방',value:'3일+',note:'외출모드 권장'},{label:'동결 방지',value:'전원 유지',note:'플러그 뽑지 않기'}],
  createdAt: '2026-11-30', updatedAtFallback: '2026-11-30T12:00:00+09:00', updateCountFallback: 0,
  newsKeywords: ['보일러', '난방비', '동파'], newsExclude: ['주식', '증시'],
  verdict: '버튼 이름보다 «몇 시간 비우나»와 «우리 집이 얼마나 빨리 식나»를 먼저 보세요.',
  evergreen: {
    howto: {label:'설정·사용',items:[{title:'보일러 외출모드, 출근할 때 눌러도 될까? 비우는 시간에 따라 답이 갈리는 이유',slug:'boiler-away-mode-vs-lower-temp',badge:'표',updatedAt:'2026-11-30'}]},
    troubleshoot: {label:'동파·고장',items:[]}, compare: {label:'방식 비교',items:[]}, buying: {label:'난방용품 판단',items:[]},
  },
  specsTitle: '집을 비우기 전에 볼 것',
  specs: [{label:'비우는 시간',value:'당일·이틀·3일 이상'},{label:'난방 방식',value:'개별 가스·지역난방'},{label:'외출 동작',value:'모델별 작동 온도·주기'},{label:'동파',value:'전원·밸브·노출 배관'}],
  faq: [{q:'외출모드를 24시간 켜 둬도 되나요?',a:'됩니다. 집이 기준 온도 아래로 식을 때만 가동합니다. 기준 온도는 모델마다 다릅니다.'},{q:'지역난방도 전원을 꺼도 되나요?',a:'아닙니다. 한국지역난방공사는 전원이 끊기면 밸브가 열려 난방비가 많이 나올 수 있다며 전원 유지를 안내했습니다.'}],
  timelineTitle: '자료 확인 이력', timeline: [{date:'2026-11-30',text:'정책브리핑·제조사·한국지역난방공사 안내 대조, 외출모드 기준 글 작성'}],
  affiliate: {allowed:true,slots:[
    { slot: 'heat-hygrometer', label: '디지털 온습도계', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=177857493&itemId=6909117104&vendorItemId=96118053210&traceid=V0-153-6c30ed4f14370c6d&requestid=20261130123630149049712899&token=31850C%7CGM&pt=0&slot=1' },
    { slot: 'heat-door-vinyl', label: '방풍비닐 커튼', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=8515413840&itemId=24651627051&vendorItemId=91153400357&traceid=V0-153-8f5ab98fa4b4e470&clickBeacon=cbfb7000-ec83-11f1-a836-d89a2efd6c3f%7E3&requestid=20261130150343175249839746&token=31850C%7CMIXED&pt=1&slot=3' },
    { slot: 'heat-draft-stopper', label: '문풍지·틈막이', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9851295488&itemId=29508402053&vendorItemId=96415588334&traceid=V0-153-dfe54d7a1c1de2ab&requestid=20261130123630956211364328&token=31850C%7CGM&pt=0&slot=1' },
    { slot: 'heat-window-aircap', label: '창문 단열 에어캡', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=8528634399&itemId=931666080&vendorItemId=5310232335&traceid=V0-153-2ec90f2715908cad&clickBeacon=cd0e66a0-ec83-11f1-aa6a-ae23f7cc2a3c%7E3&requestid=20261130150344948148477954&token=31850C%7CMIXED&pt=1&slot=1' },
    { slot: 'heat-thermal-curtain', label: '단열 커튼', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=8565605861&itemId=24810100122&vendorItemId=91817658128&traceid=V0-153-e5da1e9caead618d&requestid=20261130123632670309635253&token=31850C%7CGM&pt=0&slot=1' },
    { slot: 'heat-pipe-insulation', label: '배관 보온재', network: 'coupang', kind: 'accessory', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9851292969&itemId=29508395287&vendorItemId=96415581689&traceid=V0-153-7f60a1ec87b9e6be&requestid=20261130123633536036706334&token=31850C%7CGM&pt=0&slot=1' },
    { slot: 'heat-carbon-mat', label: '탄소매트', network: 'coupang', kind: 'device', targetUrl: 'https://link.coupang.com/re/AFFSDP?lptag=AF3904190&pageKey=9846713288&itemId=29495416916&vendorItemId=96403075536&traceid=V0-153-6233a3305efc71dc&requestid=20261130123634933049713704&token=31850C%7CGM&pt=0&slot=1' },
  ]},
  editor: {name:'서지현',beat:'제도·지원금·생활비',statement:'정부 브리핑과 제조사·한국지역난방공사 안내를 대조합니다.'},
  related: [{title:'에너지바우처',slug:'energy-voucher'},{title:'탄소전기매트',slug:'carbon-heated-mat'},{title:'가습기',slug:'humidifier'}],
  tags: ['보일러외출모드','난방비절약','겨울난방','동파방지','외풍차단'], schema:{collection:true},
}
