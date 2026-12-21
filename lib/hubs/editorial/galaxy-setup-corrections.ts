import type { HubDocument } from '../index'

const checkedAt = '2026-12-22T08:34:00+09:00'

export const FOLD8_SELF_CHECK: HubDocument = {
  slug: 'self-check-before-service',
  format: 'troubleshoot',
  title: '갤럭시 Z 폴드8 자가진단: 화면·터치 이상, A/S 전에 확인할 것',
  lead: '메인 화면의 정품 보호필름은 직접 떼지 마세요. 터치가 안 되면 삼성 멤버스에서 폰 진단을 실행하고, 어느 화면에서 어떤 증상이 반복되는지 확인하세요.',
  generatedBy: 'ai-source-checked',
  updatedAt: checkedAt,
  affiliateSlotIds: [],
  sourceNote: '삼성전자서비스의 폴더블 메인 화면 보호필름 안내 https://www.samsungsvc.co.kr/solution/1086672 및 폰 진단 안내 https://www.samsungsvc.co.kr/solution/1263459 를 바탕으로 작성했습니다.',
  blocks: [
    { heading: '메인 화면의 정품 보호필름은 그대로 두세요', content: '정정: 이전 글은 터치 이상을 확인하려고 보호필름을 떼 보라고 안내했습니다. 삼성전자서비스는 메인 화면의 정품 보호필름을 임의로 제거하면 터치 이상이나 화면 손상이 생길 수 있다고 안내합니다. 필름에 기포가 생기거나 들떠도 떼어내지 말고 서비스센터에 점검을 요청하세요.' },
    { heading: '삼성 멤버스에서 터치와 배터리를 점검하세요', content: '삼성 멤버스 앱을 열고 자가진단 → 폰 진단에서 필요한 항목을 선택하세요. 처음 실행하면 전체 진단이 시작될 수 있습니다. 앱 버전에 따라 도움받기에서도 진단을 열 수 있습니다. 터치 문제라면 안쪽 화면과 바깥쪽 화면 중 어디에서 생기는지, 특정 앱에서만 그런지 기록해 두세요.' },
    { heading: '센터에 갈 때는 증상을 보여 주세요', content: '진단에서 이상이 나오거나 문제가 계속되면 증상이 나타난 화면, 재현 순서, 진단 결과를 메모해서 서비스센터에 보여 주세요. 화면이 꺼지거나 터치가 안 돼 진단을 시작할 수 없다면, 진단이 끝날 때까지 기다릴 필요 없이 점검을 요청하세요.' },
  ],
}

export const BUDS4_FIRST_SETUP: HubDocument = {
  slug: 'first-setup',
  format: 'howto',
  title: '갤럭시 버즈4 연결 방법: 처음 설정하고 팝업이 안 뜰 때',
  lead: '버즈4를 처음 연결할 때는 케이스를 열고 휴대폰의 연결 팝업을 누르세요. 팝업이 안 뜨면 케이스를 연 상태에서 뒷면 연결 버튼을 3초 이상 누르세요.',
  generatedBy: 'ai-source-checked',
  updatedAt: checkedAt,
  affiliateSlotIds: [],
  sourceNote: '삼성전자서비스 버즈 시리즈 연결 방법 https://www.samsungsvc.co.kr/solution/337194 와 삼성전자 갤럭시 버즈4 제품 안내 https://www.samsung.com/sec/buds/galaxy-buds/galaxy-buds4/ 를 바탕으로 작성했습니다.',
  blocks: [
    { heading: '처음 연결할 때는 케이스만 열어 보세요', content: '휴대폰의 블루투스를 켜고 양쪽 이어버드가 들어 있는 케이스를 휴대폰 가까이에서 여세요. 갤럭시에서 연결 팝업이 뜨면 화면 안내를 따라 진행하세요.' },
    { heading: '팝업이 안 뜨면 케이스 뒷면 버튼을 누르세요', content: '이어버드 두 개를 케이스에 넣고 뚜껑을 열어 둔 채, 케이스 뒷면 연결 버튼을 3초 이상 누릅니다. 표시등이 녹색·파란색·빨간색으로 깜빡이면 휴대폰의 블루투스 기기 목록에서 갤럭시 버즈4를 선택하세요. 버즈4와 버즈4 프로의 수동 연결 방법입니다. 양쪽 이어버드 중 한쪽을 새로 산 경우라면 [한쪽 교체 후 연결](/hub/galaxy-buds4/single-bud-replacement) 절차가 따로 있습니다.' },
    { heading: '버즈4 기본형은 이어팁을 교체하는 모델이 아닙니다', content: '정정: 이전 글의 실리콘 이어팁 교체 안내는 오픈형인 버즈4 기본형에 해당하지 않아 삭제했습니다. 음악과 음량은 이어버드 줄기 부분을 집어 누르거나 쓸어 조작합니다. 블루투스 연결과 고급 설정 지원은 별개입니다. 삼성전자 기준으로 Galaxy Wearable의 고급 설정에는 Android 12 이상 및 메모리 1.5GB 이상인 스마트폰이 필요합니다.' },
  ],
}
