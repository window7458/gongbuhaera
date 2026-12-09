// 문자(SMS) 자동 발송 설정
// -----------------------------------------------------------------
// 학생이 이번 주 3일 이상 학습을 안 하면, 등록해둔 부모님 번호로 자동 문자를 보내려고 해요.
// 근데 이건 OneSignal 때와 다르게 코드만으로는 완성이 안 돼요. 이유:
//
// 1) 문자 발송 API(예: 알리고, NHN Cloud 등)는 대부분 브라우저(클라이언트)에서
//    직접 호출하는 걸 막아놔요(CORS). 그래서 이 코드는 "서버"에서 호출해야 하는데,
//    지금 이 앱은 서버 없이 정적 파일만 배포하는 구조라 바로 연결이 안 돼요.
// 2) 그래서 아래 두 가지 중 하나가 필요해요:
//    A) 무료 서버리스 함수(예: Vercel, Google Cloud Functions 무료 티어)를 하나 만들어서
//       그 함수가 문자 API를 대신 호출하게 하고, 이 앱은 그 함수 주소만 호출하는 방식
//    B) Firebase를 Blaze(종량제) 플랜으로 바꾸고 Cloud Functions로 처리하는 방식
//       (Blaze는 무료 사용량 안에서는 요금이 안 나가지만, 카드 등록은 필요해요)
//
// 알리고(https://smartsms.aligo.in) 기준으로 필요한 값은 이거예요:
//   - API Key, User ID, 발신번호(사전 등록 필요)
// 이 값들과, 위 A/B 중 어떤 방식으로 서버를 둘지 정해지면 이 파일과 아래
// sendParentSMS 함수를 실제로 채워드릴게요. 지금은 자리만 만들어뒀어요.
//
// 그동안은 화면에 "문자 발송 필요" 알림만 뜨고, 실제 발송은 선생님이 직접 하시면 돼요
// (이미 학생 상세 화면에 부모님 번호를 메모해두는 칸이 있어요).
// -----------------------------------------------------------------

window.SMS_PROXY_URL = ""; // 서버리스 함수 주소를 만들면 여기에 입력

async function sendParentSMS(phone, message) {
  if (!phone) return { sent: false, reason: "no-phone" };
  if (!window.SMS_PROXY_URL) return { sent: false, reason: "not-configured" };
  try {
    const res = await fetch(window.SMS_PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, message })
    });
    return { sent: res.ok };
  } catch (e) {
    return { sent: false, reason: "network-error" };
  }
}
