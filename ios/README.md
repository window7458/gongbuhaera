# 영어 학습 앱 - 기능 뼈대 (콘텐츠 제외)

## 구조
- `Models/` : 데이터 모델 (User, DailyProgress, WordItem, GrammarCategory/Item, Passage/Sentence, ListeningSet/Item)
- `Managers/` : FirebaseManager(로그인 유지), NotificationManager(알림+콕찌르기), SpeechRecognitionManager(음성인식 채점), ContentManager(콘텐츠 CRUD)
- `Views/Auth` : 로그인/회원가입
- `Views/Student` : 숙제장, 단어, 문법암기, 지문암기(학습+암기테스트), 독해해석, 듣기
- `Views/Admin` : 선생님 대시보드(콕찌르기), 단어/문법/지문/듣기 관리
- `functions/index.js` : 콕 찌르기 푸시를 서버에서 보내는 Cloud Function

## 꼭 해주셔야 하는 설정 (Swift Playgrounds / Xcode 공통)

1. **Firebase 프로젝트 생성** → iOS 앱 등록 → `GoogleService-Info.plist` 다운로드해서 프로젝트에 추가
2. **SPM 패키지 추가**: `https://github.com/firebase/firebase-ios-sdk`
   - FirebaseAuth, FirebaseFirestore, FirebaseMessaging, FirebaseFunctions 선택
3. **Firestore 시작** (테스트 모드로 시작 후 나중에 보안 규칙 작성 필요 - 학생이 다른 학생 데이터 못 보게, 관리자만 콘텐츠 쓰기 가능하게)
4. **Cloud Functions 배포**: `functions/` 폴더에서 `firebase deploy --only functions` (Node 18+, `firebase-admin`, `firebase-functions` 설치 필요)
5. **APNs 키 등록** (Apple Developer → Firebase Cloud Messaging 설정)에서 등록해야 실제 기기에서 푸시(콕 찌르기)가 옵니다.
6. **Info.plist 권한 문구 추가** (지문암기 음성인식 필수):
   - `NSMicrophoneUsageDescription` : "지문 암기 테스트를 위해 마이크가 필요합니다."
   - `NSSpeechRecognitionUsageDescription` : "말한 내용을 인식해 암기 여부를 확인합니다."
7. **Push Notifications + Background Modes(Remote notifications) Capability** 추가

## 자동 로그인
Firebase Auth는 기기 키체인에 세션을 저장하므로, 한번 로그인하면 앱을 종료했다 다시 켜도
`RootView`가 자동으로 학생/선생님 화면으로 바로 진입합니다. 로그아웃 버튼을 누르기 전까지 유지됩니다.

## v2 업데이트 (스피킹, 지문암기 확장, 숙제장/일일학습 분리, 부모님 알림, 앱잠금 골격)

**구조 변경**
- 예전 "숙제장" 탭 → **"일일학습"**으로 이름 변경 (`DailyStudyView.swift`). 단어/문법/스피킹/독해/듣기 완료 체크리스트.
- **새 "숙제장" 탭**은 과외 시간에 선생님이 직접 올리는 과제 투두리스트 (`HomeworkView.swift` + 관리자용 `HomeworkAdminView.swift`).
- 오늘 학습 완료(`isFullyCompleted`) 조건에서 **지문암기 제외** (내신기간 전용 선택 기능으로 전환), 대신 **스피킹 연습**이 필수 항목으로 추가됨.

**스피킹 (새 탭)**
- `Data/SpeakingData.swift`에 발음 까다로운 단어/문장 하드코딩. TTS로 듣고, 음성인식으로 따라 읽기 채점.

**지문암기 확장** (`Views/Student/PassageStudyModes.swift`)
- 발음 듣기(TTS 전체 낭독), 영어만 보기, 영어+해석+문법분석(기존), 지문 단어 탭해서 개인 단어장 저장, 해석/암기 가리기 연습(영어·한글 각각).
- 개인 단어장은 `Managers/PersonalWordManager.swift`로 Firestore에 저장 (`users/{uid}/personalWords`).

**단어 학습**
- 목록 학습 + **플래시카드 자율학습 모드** 추가, 발음 듣기 버튼 포함.

**문법 암기** — 3개 탭으로 재구성
- **문법노트**: `Data/GrammarNoteData.swift`에 2·3·4·5형식 동사 목록 하드코딩, 카테고리별로 펼쳐보기.
- **빈칸채우기**: `Data/GrammarFillBlankData.swift`에 가정법/관계사/비교급 등 패턴 연습 문제.
- **선생님 자료**: 기존 Firestore 기반 관리자 입력 콘텐츠.

**듀오링고 스타일 강화**
- `SoundManager` (시스템 사운드로 정답/오답/완료 효과음), `DuoMascot` (부엉이 캐릭터, 완료 화면에 등장), 화면 전환 애니메이션 추가.

**부모님 알림 (미완료 3일 이상 시 문자)**
- 관리자 → 학생 상세페이지에서 학생별로 **알림 대상 여부(on/off) + 부모님 연락처**를 직접 입력·저장 (Firestore에 안전하게 저장, 소스코드에는 개인정보 없음).
- `functions/index.js`의 `weeklyParentNotificationCheck`가 매주 일요일 21시(KST)에 자동 체크, 최근 7일 중 미완료 3일 이상이면 문자 발송.
- ⚠️ 실제 문자 발송은 국내 SMS 서비스(쿨SMS 등) 연동이 필요합니다. 가입 후 API 키 설정하고 `npm install coolsms-node-sdk` 후 함수 안 주석을 해제하세요. (카카오 알림톡은 사업자등록+템플릿 승인이 필요해 나중에 업그레이드 옵션으로 고려하세요.)

**앱 잠금 (미완료 시 게임/유튜브/인스타 랜덤 차단) — 실험적 골격만 포함**
- `Managers/AppBlockManager.swift`에 Family Controls 프레임워크 기반 골격 작성함.
- ⚠️ 이건 애플의 Screen Time API라 (1) Xcode에서 "Family Controls" Capability 추가, (2) 실기기에서만 테스트 가능(시뮬레이터 불가), (3) 학생 본인이 앱에서 직접 "권한 허용" + "잠글 앱 카테고리 선택"을 최초 1회 해야 함, (4) 서버에서 원격으로 트리거하는 게 아니라 학생 기기가 앱을 켤 때마다 스스로 검사해서 스스로 잠그는 구조입니다.
- 지금은 뼈대만 있고, `StudentMainTabView`에 연결은 안 해뒀어요. 실기기 테스트 가능하실 때 `AppBlockSetupView()`를 어딘가에 띄우고, `.task`에서 `AppBlockManager.shared.checkAndApplyBlockIfNeeded(...)`를 최근 7일 데이터로 호출하도록 연결하시면 됩니다.

**Xcode에 반영하는 법 (기존 프로젝트에 업데이트 적용)**
1. 이 zip을 다시 맥미니로 옮기고 압축 풀기
2. Xcode 왼쪽 파일 목록에서 기존 `Models`, `Managers`, `Views`, `Theme`, `Data` 폴더를 전부 선택 후 삭제 (Move to Trash 선택 — 실제 파일도 지워지니, 압축 푼 새 폴더가 있는 상태에서 지우세요)
3. 압축 푼 새 폴더에서 같은 5개 폴더(`Models`, `Managers`, `Views`, `Theme`, `Data`)를 다시 드래그해서 넣기 (Copy items if needed 체크)
4. `GoogleService-Info.plist`는 그대로 유지 (다시 안 넣어도 됨)
5. 빌드(▶)
- 문법 자료 주시면 카테고리별로 `grammarCategories` / `grammarItems`에 나눠 넣을게요.
- 고1 모의고사 지문 + 해석 + 문법분석 주시면 `PassageAdminView` 데이터 구조에 맞춰 대량 입력 스크립트도 만들어드릴 수 있습니다.

## 단어장 (하드코딩)
`Data/WordData.swift`에 두 단어장이 코드로 직접 내장되어 있습니다 (Firestore 연동 없음, 바로 동작):
- **워드마스터 고등 BASIC** (`wordBookBasic`, id: "basic")
- **워드마스터 수능 2000** (`wordBookSuneung`, id: "suneung")

학생 화면에서 세그먼트 탭으로 두 단어장 중 골라 학습할 수 있고, 매일 랜덤으로 Day가 배정됩니다.
단어를 더 추가/교체하고 싶으면 `Data/WordData.swift`의 `StaticWord(word:meaning:)` 배열에 직접 추가하시면 됩니다 (재컴파일 필요).

## 게임화 시스템 (듀오링고 스타일)
- **스트릭 🔥**: 하루에 한 번이라도 활동(단어테스트 통과, 문법/지문/독해/듣기 완료)하면 +1. 어제도 오늘도 활동 없으면 리셋됩니다.
- **XP 💎**: 단어 테스트 통과 20XP, 문법/지문/독해/듣기 완료 각 15XP. 상단바에 실시간 표시됩니다.
- **리그 🏆**: 브론즈 → 실버 → 골드 → 사파이어 → 다이아몬드 5단계. `LeagueView` 탭에서 같은 티어 학생들과 주간 XP 랭킹을 봅니다.
- **주간 승급/강등**: `functions/index.js`의 `weeklyLeagueReset`이 매주 월요일 00:00(KST)에 자동 실행되어, 티어별 상위 1/3 승급·하위 1/3 강등 후 주간 XP를 초기화합니다.
  - ⚠️ Cloud Scheduler를 쓰는 함수라서 **Firebase Blaze(종량제) 플랜**이 필요합니다. 무료 Spark 플랜이면 이 함수만 배포가 안 되고, 나머지 기능(콕 찌르기 등)은 정상 동작합니다.
- 디자인 토큰과 컴포넌트는 `Theme/DuoTheme.swift`에 있습니다 (그린/블루/옐로우 컬러, 3D 눌림 버튼, 진행률 링, 정답/오답 배너, 완료 축하 애니메이션).
