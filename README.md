# 공부해라 (gongbuhaera)

영어 개인 튜터링 학생용 **PWA 웹앱**. 학생 화면과 선생님(관리자) 화면으로 나뉘고, 듀오링고처럼 스트릭 · XP · 다이아 · 쿠폰 · 리그로 학습을 게임화했어요.

- 배포 주소: **https://gongbuhaera-13977.web.app**
- 지문 데이터(`js/readingBankData.js`, `js/examPrepSeed.js`)는 저작권 때문에 예시 1개만 남겼어요. 배포본에는 원래 데이터가 들어 있어요.
- 화면 구성 · 디자인 시스템: [docs/앱소개_디자인레퍼런스.md](docs/앱소개_디자인레퍼런스.md)
- 푸시(콕 찌르기) 설정: [PUSH_SETUP.md](PUSH_SETUP.md)

## 기능

| 학생 | 선생님(관리자) |
|---|---|
| 📋 숙제장 · ✅ 일일학습 · 🔤 오늘단어 (플래시카드 · 퀴즈) | 👥 학생현황 (스트릭 · XP · 최근 7일 기록, 미완료 3일 경고) |
| 📐 문법 · 🎤 스피킹 (Azure 발음 평가) · 🎧 듣기 · 📖 독해 | 🔔 콕 찌르기 푸시, 학생 화면 미리보기 |
| 🧠 지문 암기 · 🏆 리그 · ⚙️ 내정보 (다이아 상점 · 쿠폰함 · 마스코트) | 📋 숙제 · 📐 문법 · 🧠 지문 · 🎧 듣기 관리, ⚙️ 일일학습 구성 · 쿠폰 관리 |

## 구조

```
index.html, css/, js/app.js     앱 본체 (빌드 없는 순수 HTML/JS, ES 모듈)
js/*Data.js, examPrepSeed.js    단어 · 문법 · 듣기 · 독해 · 스피킹 내장 데이터
manifest.json, service-worker.js, icons/   PWA (홈 화면 설치, 오프라인 캐시)
firebase-messaging-sw.js, js/push.js       FCM 웹 푸시 수신
push/onesignal/                 OneSignal 웹 푸시 서비스워커 (루트 SW와 충돌 피하려고 분리)
local-push-server/              콕 찌르기 푸시 발송 스크립트 (내 PC에서 실행)
functions/                      Cloud Functions 버전 콕 찌르기 (Blaze 필요해서 현재 미사용)
```

## Firebase 연결

프로젝트 ID **`gongbuhaera-13977`** (`.firebaserc`)

| 서비스 | 쓰는 곳 |
|---|---|
| **Authentication** | 학생 회원가입 · 로그인, 선생님 계정 1개 고정 |
| **Realtime Database** | 학생 기록, 숙제, 지문, 쿠폰, `pokeRequests`(콕 찌르기 요청) |
| **Cloud Messaging (FCM)** | 콕 찌르기 웹 푸시. 학생 로그인 때 알림 권한을 받아 `fcmToken` 저장 |
| **Hosting** | 정적 파일 배포 (아래) |

- 웹 앱 설정값은 `js/firebase-config.js`에 있어요. Firebase 웹 설정과 VAPID **공개** 키는 원래 브라우저에 노출되는 값이라 커밋해도 돼요. 대신 데이터 보호는 **Realtime Database 보안 규칙**으로 해요.
- **요금제는 Spark(무료)**예요. Cloud Functions 배포에는 Blaze(카드 등록)가 필요해서, 콕 찌르기는 `local-push-server/send-pokes.js`를 내 PC에서 켜 두는 방식으로 바꿨어요. 이 스크립트가 `pokeRequests`를 실시간 감시하다가 FCM으로 푸시를 보내요.

## 배포 (Firebase Hosting)

GitHub Pages가 아니라 **Firebase Hosting**으로 배포해요. `firebase.json`이 레포 루트(`"public": "."`)를 그대로 올려요.

```powershell
npm install -g firebase-tools   # 처음 한 번
firebase login                  # 프로젝트 소유 구글 계정
firebase deploy --only hosting  # → https://gongbuhaera-13977.web.app
```

- 이 레포는 **코드 보관용**이에요. push한다고 자동 배포되지 않아요. 배포는 위 명령으로 직접 해요.
- 배포하기 전에 아래 비밀 키 2개를 로컬에서 채워 넣어야 해당 기능이 동작해요.
- PWA 캐시 때문에 새 버전이 바로 안 보이면 `service-worker.js`의 캐시 버전을 올려요.

## 비밀 키 (레포에 없음)

| 파일 | 값 | 어디서 |
|---|---|---|
| `js/azure-config.js` | `AZURE_SPEECH_KEY` (리전 japaneast) | Azure 포털 > Speech 리소스 > 키 및 엔드포인트 |
| `js/onesignal-config.js` | `ONESIGNAL_REST_API_KEY` | OneSignal > Settings > Keys & IDs |
| `local-push-server/serviceAccountKey.json` | Firebase 서비스 계정 키 | Firebase 콘솔 > 프로젝트 설정 > 서비스 계정 > 새 비공개 키 |

`serviceAccountKey.json`은 프로젝트 전체를 조작할 수 있는 키라서 `.gitignore`에 넣어 뒀어요. 절대 커밋하지 마세요.

## 콕 찌르기 푸시 실행

```powershell
cd local-push-server
npm install
node send-pokes.js   # "콕 찌르기 감시 시작..." → 창을 켜 둔 동안만 발송
```

아이폰은 PWA를 홈 화면에 설치해야 알림이 와요(iOS 16.4+). 자세한 건 [PUSH_SETUP.md](PUSH_SETUP.md)를 보세요.

## 남은 일

- 부모님 문자 자동 발송(`js/sms-config.js`): 문자 API는 서버에서 호출해야 해서 자리만 만들어 둠
- OneSignal 정기 알림은 대시보드 스케줄로 설정
