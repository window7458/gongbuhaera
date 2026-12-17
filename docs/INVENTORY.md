# 파일 인벤토리 & 중복/버전 판정

원본 위치: `바탕 화면\프로젝트\Word Master 단어앱` (22개),
`바탕 화면\프로젝트\공부해라 영어앱` (16개). 수정일은 KST.
원본은 삭제·이동하지 않았습니다. 판정 기준: 같은 계보에서는 버전이
크거나 날짜가 늦은 최신본만 남기고, 자격증명 파일은 무조건 제외.

## Word Master 단어앱 (22개)

| 파일 | 크기(B) | 수정일(KST) | 내용 요약 | 판정 |
|---|---:|---|---|---|
| daily_words_full.json | 278,204 | 2026-07-09 21:10 | 단어 2,999개(word/meaning) 전체 목록 | ✅ data/ 포함 |
| word-master.html | 63,622 | 2026-04-15 21:03 | Firestore 웹앱, 역할선택·단어장·플래시카드·본문학습 | 제외 — 04-19본이 날짜상 최신. 단 UI 구성이 달라 완전한 상위호환인지는 미확정 |
| word.html | 17,190 | 2026-03-29 16:20 | Personal Edition, localStorage 개인 단어장 초기본 | 제외 — 초기본 |
| word_master (1).html | 63,672 | 2026-04-19 17:15 | Firestore 웹앱, 시험코드·숙제·본문·TTS | ✅ web/word-master-2026-04-19.html (Firebase 설정값 플레이스홀더 치환) |
| word_master.html | 59,970 | 2026-04-19 16:52 | 위 파일의 직전본(TTS 버튼 등 차이) | 제외 — 같은 날 구본 |
| word_master_basic_day_format.json | 99,444 | 2026-03-30 00:40 | 고등 BASIC 30일×40=1,200개 | ✅ data/ 포함 |
| word_master_dict.json | 153,110 | 2026-03-30 00:33 | 수능 2,000개, 숫자 키 형식 | 제외 — suneung2000_day_format과 Day별 내용 완전 동일 |
| word_master_firebase_config_applied.html | 293,234 | 2026-03-30 01:54 | Firebase 설정 적용본, 단어 2,694개 내장 | 제외 — v4로 대체 |
| word_master_firebase_cute_review.html | 302,558 | 2026-03-30 02:48 | 복습 UI 개선본 | 제외 — v4로 대체 |
| word_master_firebase_en_to_kr_autosubmit.html | 308,825 | 2026-03-30 02:58 | 영→한 자동제출 추가 | 제외 — fixed본·v4로 대체 |
| word_master_firebase_en_to_kr_autosubmit_fixed.html | 310,740 | 2026-03-30 03:06 | 자동제출 수정본 | 제외 — v4로 대체 |
| word_master_firebase_login_fixed.html | 294,784 | 2026-03-30 02:10 | 로그인 수정본 | 제외 — v4로 대체 |
| word_master_firebase_ready.html | 293,156 | 2026-03-30 01:48 | Firebase 준비본 | 제외 — v4로 대체 |
| word_master_firebase_student_results.html | 308,229 | 2026-03-30 02:52 | 학생 결과 화면 추가 | 제외 — v4로 대체 |
| word_master_suneung2000_day_format.json | 153,260 | 2026-03-30 00:45 | 수능 2000, 50일×40=2,000개 | ✅ data/ 포함 |
| word_master_ui_same_no_basic.html | 270,273 | 2026-03-30 01:23 | Firebase 이전, BASIC 제외 UI본 | 제외 — v4로 대체 |
| word_master_v2.html | 341,770 | 2026-03-30 11:02 | v2, 본문 추가 등 | 제외 — v4가 최신 |
| word_master_v2_modified.html | 342,900 | 2026-03-30 12:03 | v2 수정본 | 제외 — v4가 최신 |
| word_master_v3_light_editable.html | 365,475 | 2026-03-30 12:12 | v3, 편집 기능 | 제외 — v4가 최신 |
| word_master_v4_fixed.html | 373,882 | 2026-03-30 13:40 | v4 최신, 단어 2,696개 내장, 본문·시험·자동제출·TTS | ✅ web/word-master-v4.html (Firebase 설정값 플레이스홀더 치환) |
| Word_Master_고등BASIC_앱.html | 88,387 | 2026-03-29 22:56 | BASIC 전용 초기 앱, 약 798개 내장 | 제외 — v4에 통합 |
| word_meaning_workbook.pdf | 78,001 | 2026-06-13 16:40 | 한글 뜻 쓰기 워크북 4쪽·42단어 | ✅ docs/ 포함 |

## 공부해라 영어앱 (16개)

| 파일 | 크기(B) | 수정일(KST) | 내용 요약 | 판정 |
|---|---:|---|---|---|
| apply_rtdb.sh | 37,043 | 2026-07-09 18:57 | iOS 앱을 Firestore→Realtime Database로 바꾸는 패치 스크립트(8개 파일 덮어씀) | ✅ 내용을 ios/에 적용, 스크립트 자체는 제외 |
| DuoTheme.swift | 9,108 | 2026-07-09 17:04 | 듀오링고 스타일 디자인 토큰·컴포넌트 | ✅ ios/Theme/에 동일 파일 포함(해시 동일, 중복 제외) |
| EnglishStudyApp (1).zip | 90,681 | 2026-07-09 16:34 | iOS 앱 v2급(스피킹·일일학습·리그 등 36파일) | 제외 — gongbuhaera.zip이 최신 |
| EnglishStudyApp.zip | 63,312 | 2026-07-09 05:58 | iOS 앱 초기본(26파일) | 제외 — 구본 |
| gongbuhaera.zip | 180,924 | 2026-07-09 17:45 | iOS 최신본. 안에 gongbuhaera/와 gongbuhaera_v3/ 두 벌이 해시까지 완전 동일 | ✅ 한 벌만 ios/에 포함 |
| GoogleService-Info.plist | 885 | 2026-07-09 15:18 | Firebase iOS 설정(자격증명성) | ❌ 제외 — 값은 읽지 않음 |
| heredoc_command.txt | 12,167 | 2026-07-09 17:30 | PassageStudyModes.swift 생성 명령, 내용 동일 | 제외 — 중복 |
| lesson_to_day_format.json | 16,531 | 2026-03-30 03:11 | 레슨→Day 변환 5일·248개 | ✅ data/ 포함 |
| lesson_to_day_mapping.txt | 85 | 2026-03-30 03:10 | day=lesson 매핑표 | ✅ data/ 포함 |
| PassageStudyModes.swift | 12,054 | 2026-07-09 17:04 | 지문 학습 모드(TTS·영어만·단어장·가리기) | ✅ ios/Views/Student/에 동일 파일 포함(해시 동일) |
| passages_data.js | 1,376,259 | 2026-07-10 12:28 | 수능 지문 300개 영문/해석 데이터 | ✅ data/ 포함 |
| suneung_english_2000.json | 3,455 | 2026-03-30 02:14 | day1 40개만 있는 불완전본 | 제외 — suneung2000 완성본으로 대체 |
| suneung_voca_2000_by_day.json | 7,137 | 2026-03-30 02:26 | day1+day50, 80개만 있는 불완전본 | 제외 — 완성본으로 대체 |
| vocab_exam_app.html | 82,995 | 2026-06-09 21:58 | 공통영어1 2차 어휘 학습·모의고사 | ✅ web/vocab-exam-app.html |
| vocab_quiz_179.html | 21,494 | 2026-04-14 20:32 | 공통영어1 단어 179개 퀴즈 | 제외 — exam_app이 늦고 큼. 단 시험 범위가 다르면 재검토 |
| 공부해라_앱소개_디자인레퍼런스.md | 9,349 | 2026-07-10 13:53 | PWA 앱 소개·IA·디자인 시스템 문서 | ✅ docs/ 포함 |

## 자격증명 제외 확인

- GoogleService-Info.plist: 제외, 값 미열람.
- Downloads의 firebase adminsdk json: 후보에 넣지 않음(열람도 안 함).
- 웹 HTML 2개의 Firebase 웹 설정값(apiKey 등): 플레이스홀더로 치환.
- 정리본 전체를 Google API 키·private key·adminsdk·GitHub 토큰·
  AWS 키·Bearer 토큰 패턴으로 스캔해 잔존 없음 확인(.gitignore의
  패턴 문자열 1건 제외).
