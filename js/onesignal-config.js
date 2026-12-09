// OneSignal 설정 파일
// -----------------------------------------------------------------
// App ID는 이미 넣어놨어요. 남은 건 REST API Key 하나예요 (콕 찌르기 전송용).
//
// 1. https://onesignal.com 로그인 → 해당 앱 선택 → Settings > Keys & IDs
// 2. "REST API Key" 값을 복사해서 아래 ONESIGNAL_REST_API_KEY에 붙여넣기
//
// ⚠️ 서비스워커 경로 설정 (대시보드에서 딱 한 번만 하면 돼요):
// 이 프로젝트는 이미 firebase-messaging-sw.js(콕 찌르기 구버전)랑 service-worker.js(PWA)가
// 사이트 루트(/)를 쓰고 있어서, OneSignal 서비스워커는 충돌을 피하려고
// /push/onesignal/OneSignalSDKWorker.js 경로에 따로 만들어뒀어요 (파일은 이미 추가됨).
// OneSignal 대시보드에서도 이 경로를 알아야 하니 아래처럼 설정해주세요:
//   Settings > Push & In-App > Web > Advanced Push Settings
//   → "Customize service worker paths and filenames" 켜기
//   → Path to service worker files: push/onesignal/
//   → Main/Updater service worker filename: OneSignalSDKWorker.js
//   → Service worker registration scope: /push/onesignal/
//
// 매일 정해진 시간 자동 알림은 코드가 필요 없어요:
// OneSignal 대시보드 > Messages > New Push 만들 때 Schedule 옵션에서
// "매일 반복 + 원하는 시간(예: 20:00)"을 설정하면 끝이에요.
// -----------------------------------------------------------------

window.ONESIGNAL_APP_ID = "e1adcb9e-dc8b-4726-be9e-9c6c4e797a01";
window.ONESIGNAL_REST_API_KEY = "";  // ← 배포 전 붙여넣기 (레포에는 올리지 않음)
