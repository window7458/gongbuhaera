# 공부해라 (gongbuhaera)

영어 개인 튜터링 학생들을 위한 영어 학습 앱 모음입니다. 같은 프로젝트의
Word Master 웹 버전과 공부해라 iOS 버전을, 중복·구버전을 걷어내고
최신본만 남겨 정리한 저장소입니다. 전체 파일 판정 기록은
`docs/INVENTORY.md`에 있습니다.

## 구조

- `ios/` — SwiftUI iOS 앱 최신본. `gongbuhaera.zip`의 `gongbuhaera/`
  한 벌(같은 zip 안 `gongbuhaera_v3/`와 완전 동일해 한 벌만 남김)에,
  그보다 늦게 나온 `apply_rtdb.sh`의 Realtime Database 전환 패치
  (Managers 6개 + `RTDBHelpers.swift` 신규 + AdminStudentDetailView +
  Models, 총 8개 파일)를 적용한 상태입니다.
  - 학생: 숙제장, 일일학습, 단어(플래시카드), 문법암기, 스피킹,
    지문암기, 독해, 듣기, 리그(XP·스트릭)
  - 선생님: 대시보드, 학생 상세, 숙제/지문/문법/듣기 관리
  - `ios/functions/index.js` — 콕 찌르기 푸시, 주간 리그 승급/강등,
    부모님 알림 체크 Cloud Functions
  - 설정 방법은 `ios/README.md` 참고. 단, 그 문서는 Firestore 기준이라
    RTDB 전환 후에는 SPM 패키지에 FirebaseDatabase가 추가로 필요하고,
    `GoogleService-Info.plist`는 각자 Firebase 콘솔에서 받아 넣어야
    합니다 (저장소에 포함하지 않음, `.gitignore` 처리).
- `web/` — 단일 HTML 웹앱 최신본들
  - `word-master-v4.html` — 버전 번호 기준 최신(v4). 단어 2,696개
    내장, 본문 학습, 시험/자동제출, Firebase(Firestore) 로그인.
  - `word-master-2026-04-19.html` — 날짜 기준 웹 최신본(2026-04-19).
    Firestore 기반, 시험 코드·숙제·본문 관리.
  - `vocab-exam-app.html` — 공통영어1 2차 어휘 학습 & 모의고사
    (2026-06-09, 별도 범위라 함께 보관).
  - ⚠️ 두 Word Master HTML의 Firebase 웹 설정값(apiKey 등)은
    저장소에 올리지 않기 위해 `YOUR_APIKEY` 같은 플레이스홀더로
    치환해 두었습니다. 실제로 쓰려면 본인 Firebase 프로젝트 설정값으로
    교체하세요. 원본 파일은 PC에 그대로 있습니다.
- `data/` — 단어·지문 데이터 최신본
  - `daily_words_full.json` — 단어 2,999개 (2026-07-09)
  - `word_master_basic_day_format.json` — 고등 BASIC 30일 × 40개
  - `word_master_suneung2000_day_format.json` — 수능 2000, 50일 × 40개
  - `lesson_to_day_format.json` + `lesson_to_day_mapping.txt` —
    레슨→Day 변환본 248개와 매핑표
  - `passages_data.js` — 수능 지문 300개(영문/해석) (2026-07-10)
- `docs/` — 앱 소개·디자인 레퍼런스, 단어 워크북 PDF, 파일 인벤토리

## 자격증명 관련

`GoogleService-Info.plist`, Firebase Admin SDK 키 등 자격증명 파일은
이 저장소에 포함하지 않습니다. `.gitignore`에 패턴을 넣어 두었습니다.
