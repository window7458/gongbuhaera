# 공부해라 (gongbuhaera)

영어 개인 과외 학생용 PWA 웹앱임. 학생 화면과 선생님(관리자) 화면으로 나뉘며, 스트릭·XP·다이아·쿠폰·리그로 학습을 게임화함.

- 배포 주소: https://gongbuhaera-13977.web.app
- 화면 구성과 디자인 시스템: [docs/앱소개_디자인레퍼런스.md](docs/앱소개_디자인레퍼런스.md)
- 푸시 알림(콕 찌르기) 설정: [PUSH_SETUP.md](PUSH_SETUP.md)
- 지문 데이터(`js/readingBankData.js`, `js/examPrepSeed.js`)는 저작권 문제로 예시 1개만 남김. 배포본에는 원래 데이터가 들어 있음.

## 기능

| 학생 | 선생님(관리자) |
|---|---|
| 숙제장, 일일학습, 오늘단어(플래시카드, 퀴즈) | 학생 현황(스트릭, XP, 최근 7일 기록, 3일 이상 미완료 경고) |
| 문법, 스피킹(Azure 발음 평가), 듣기, 독해 | 콕 찌르기 푸시, 학생 화면 미리보기 |
| 지문 암기, 리그, 내 정보(다이아 상점, 쿠폰함, 마스코트) | 숙제·문법·지문·듣기 관리, 일일학습 구성, 쿠폰 관리 |

## 구조

```
index.html, css/, js/app.js       앱 본체 (빌드 없는 HTML/JS, ES 모듈)
js/*Data.js, examPrepSeed.js      단어, 문법, 듣기, 독해, 스피킹 내장 데이터
manifest.json, service-worker.js, icons/   PWA(홈 화면 설치, 오프라인 캐시)
firebase-messaging-sw.js, js/push.js       FCM 웹 푸시 수신
push/onesignal/                   OneSignal 웹 푸시 서비스워커 (루트 서비스워커와 충돌하지 않도록 분리)
local-push-server/                콕 찌르기 푸시 발송 스크립트 (로컬 PC에서 실행)
functions/                        Cloud Functions 버전 콕 찌르기 (Blaze 요금제가 필요해 현재 미사용)
```

## Firebase 구성

프로젝트 ID `gongbuhaera-13977` (`.firebaserc`)

| 서비스 | 용도 |
|---|---|
| Authentication | 학생 회원가입·로그인, 선생님 계정 1개 고정 |
| Realtime Database | 학생 기록, 숙제, 지문, 쿠폰, `pokeRequests`(콕 찌르기 요청) |
| Cloud Messaging (FCM) | 콕 찌르기 웹 푸시. 학생 로그인 시 알림 권한을 받아 `fcmToken` 저장 |
| Hosting | 정적 파일 배포 |

- 웹 앱 설정값은 `js/firebase-config.js`에 있음. Firebase 웹 설정과 VAPID 공개 키는 원래 브라우저에 노출되는 값이므로 커밋해도 무방하며, 데이터 보호는 Realtime Database 보안 규칙으로 처리함.
- Spark(무료) 요금제 사용. Cloud Functions 배포에는 Blaze 요금제(카드 등록)가 필요해, 콕 찌르기는 `local-push-server/send-pokes.js`를 로컬 PC에서 실행하는 방식으로 바꿈. 이 스크립트가 `pokeRequests`를 실시간으로 감시하다가 FCM으로 푸시를 보냄.

## 배포

GitHub Pages가 아닌 Firebase Hosting으로 배포함. `firebase.json`이 저장소 루트(`"public": "."`)를 그대로 업로드함.

```powershell
npm install -g firebase-tools   # 최초 1회
firebase login                  # 프로젝트 소유 구글 계정
firebase deploy --only hosting  # https://gongbuhaera-13977.web.app
```

- 이 저장소는 코드 보관용이며 push해도 자동 배포되지 않음. 배포는 위 명령으로 직접 실행함.
- 배포 전에 아래 비밀 키 2개를 로컬에서 채워야 해당 기능이 동작함.
- PWA 캐시로 새 버전이 바로 보이지 않으면 `service-worker.js`의 캐시 버전을 올림.

## 비밀 키 (저장소에 없음)

| 파일 | 값 | 발급 위치 |
|---|---|---|
| `js/azure-config.js` | `AZURE_SPEECH_KEY` (리전 japaneast) | Azure 포털 > Speech 리소스 > 키 및 엔드포인트 |
| `js/onesignal-config.js` | `ONESIGNAL_REST_API_KEY` | OneSignal > Settings > Keys & IDs |
| `local-push-server/serviceAccountKey.json` | Firebase 서비스 계정 키 | Firebase 콘솔 > 프로젝트 설정 > 서비스 계정 > 새 비공개 키 |

`serviceAccountKey.json`은 프로젝트 전체 권한을 가진 키이므로 `.gitignore`에 포함함. 커밋 금지.

## 콕 찌르기 푸시 실행

```powershell
cd local-push-server
npm install
node send-pokes.js   # "콕 찌르기 감시 시작..." 출력 후, 창이 열려 있는 동안만 발송
```

아이폰은 PWA를 홈 화면에 설치해야 알림을 받을 수 있음(iOS 16.4 이상). 자세한 내용은 [PUSH_SETUP.md](PUSH_SETUP.md) 참고.

## 남은 작업

- 부모님 문자 자동 발송(`js/sms-config.js`): 문자 API는 서버에서 호출해야 해서 자리만 만들어 둠
- OneSignal 정기 알림은 대시보드 스케줄로 설정
