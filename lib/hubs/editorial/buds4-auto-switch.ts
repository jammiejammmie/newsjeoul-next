import type { HubDocument } from '../index'

export const BUDS4_AUTO_SWITCH: HubDocument = {
  slug: 'auto-switch',
  format: 'howto',
  title: '여러 기기 사이에서 자동 전환 설정',
  lead: '버즈4를 일반 윈도우 노트북에 블루투스로 연결하는 것과 갤럭시 기기 사이에서 자동으로 소리를 전환하는 것은 다릅니다. 오토 스위치가 필요하면 먼저 지원 기기와 소프트웨어 버전, 삼성 계정을 확인하세요.',
  generatedBy: 'ai-source-checked',
  updatedAt: '2026-12-23T20:30:00+09:00',
  affiliateSlotIds: ['buds4-case'],
  sourceNote: '2026-12-23 확인: 삼성전자 한국 갤럭시 버즈4 제품 안내 https://www.samsung.com/sec/buds/galaxy-buds/galaxy-buds4/, 삼성전자 영국 버즈4 제품 안내 https://www.samsung.com/uk/business/audio-sound/galaxy-buds/galaxy-buds4-black-sm-r540nzkaeub/, 삼성전자 버즈4 전환 안내 https://insights.samsung.com/2026/04/17/how-to-pair-and-switch-galaxy-buds4-earbuds-on-your-samsung-mobile-device/, 삼성전자서비스 연결 방법 https://www.samsungsvc.co.kr/solution/337194, Microsoft Windows Bluetooth 안내 https://support.microsoft.com/ko-kr/windows/hardware/bluetooth/pair-a-bluetooth-device-in-windows. 제품별 지원 조건은 한국 공식 제품 안내를 기준으로 작성.',
  blocks: [
    { heading: '먼저 어떤 기기에서 자동 전환을 지원하나요?', content: '삼성전자 갤럭시 버즈4 제품 안내 기준입니다.\n\n- 갤럭시 스마트폰·탭: One UI 4.1.1 이상\n- 갤럭시 북: One UI Book 6.0 이상\n- 갤럭시 워치: 워치4 시리즈 이상\n\n지원되는 갤럭시 기기에서 같은 삼성 계정으로 로그인하세요. 삼성 TV는 2022년 2월 이후 출시되고 2022년 7월 이후 펌웨어 업데이트를 받은 지원 모델에서 전화 통화를 할 때만 전환이 지원됩니다. 일반 PC와 블루투스를 연결할 수 있다는 것은 오토 스위치 지원을 뜻하지 않습니다.' },
    { heading: '내 스마트폰의 설정 위치부터 확인하세요', content: '갤럭시 스마트폰에서 블루투스를 켜고 버즈4를 연결하세요. One UI 8.0 이상에서는 휴대폰 설정의 버즈4 메뉴에서, 이전 버전에서는 Galaxy Wearable 앱에서 이어버드 기능을 설정합니다. 소프트웨어 버전에 따라 추가 플러그인이 필요할 수 있습니다. 연결 관련 메뉴에서 오토 스위치 또는 끊김 없는 이어버드 연결에 해당하는 항목을 찾고, 표시된다면 활성화하세요. 구체적인 메뉴 위치는 기기와 버전에 따라 달라질 수 있습니다.\n\n정정: 모든 기기에 별도 앱을 설치하고 Wi-Fi를 켜야 한다는 이전 안내는 삭제했습니다. Galaxy Wearable 앱의 고급 설정 요건(한국 제품 안내 기준 Android 12 이상·메모리 1.5GB 이상)은 자동 전환 지원 기기 요건과 별개입니다. 아래 보호용 커버는 선택적인 액세서리 광고이며 자동 전환 문제를 해결하는 기기가 아닙니다.' },
    { heading: '자동 전환이 안 될 때는 이렇게 확인하세요', content: '두 기기 모두 지원 모델과 버전인지, 같은 삼성 계정에 로그인되어 있는지부터 확인하세요. 각 기기의 블루투스를 켜고 버즈4가 연결되는지 확인합니다. 연결은 정상인데 자동 전환이 반복해서 실패한다면 소프트웨어 업데이트를 확인하고 기기를 다시 시작해 보세요. 갤럭시 탭으로 영상을 보는 중 휴대전화로 걸려온 통화에 응답하는 상황과 같이 실제로 자동 전환을 지원하는 사용 조건에서 시험해 보세요. 계속 실패하면 정확한 모델과 소프트웨어 버전을 기록해 삼성전자서비스에 문의하세요.' },
    { heading: '일반 윈도우 노트북이라면 블루투스로 연결하세요', content: '버즈4는 일반 윈도우 PC에서도 블루투스 오디오로 연결할 수 있습니다. 이어버드 두 개를 케이스에 넣고 뚜껑을 연 채 후면 연결 버튼을 3초 이상 누른 뒤, Windows 설정의 블루투스 장치 추가에서 버즈4를 선택하세요. 회의 앱에서 사용할 때는 별도로 마이크와 스피커 입력·출력을 확인하면 됩니다. [노트북 연결 및 마이크 설정](/hub/galaxy-buds4/pc-connect-mic) 또는 [휴대폰 첫 연결 방법](/hub/galaxy-buds4/first-setup)을 참고하세요. 출처: 삼성전자 버즈4 제품 안내·삼성전자서비스 연결 방법, Microsoft Windows Bluetooth 안내.' },
  ],
}
