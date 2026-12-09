// 카드/Blaze 요금제 없이 콕 찌르기 알림을 보내는 방법.
// Cloud Functions 배포에는 Blaze(카드 등록)가 필요하지만,
// 이 스크립트는 그램(내 컴퓨터)에서 그냥 node로 실행하는 것뿐이라 완전 무료예요.
//
// 원리: Realtime Database의 /pokeRequests 에 새 항목이 생기는 걸 실시간으로 지켜보다가
// (관리자 화면에서 "콕 찌르기" 누르면 여기에 새 항목이 생겨요)
// 그 학생의 fcmToken으로 무료 FCM 푸시를 보내줘요.
//
// 단점: 이 스크립트가 켜져 있을 때만 알림이 나가요(내 컴퓨터가 서버 역할).
// 튜터링 하면서 컴퓨터 켜둘 때 터미널 창 하나 열어서 이거 계속 실행해두면 돼요.

const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://gongbuhaera-13977-default-rtdb.firebaseio.com"
});

const db = admin.database();
const pokesRef = db.ref("pokeRequests");

console.log("콕 찌르기 감시 시작... (이 창을 계속 열어두세요. Ctrl+C로 종료)");

pokesRef.on("child_added", async (snap) => {
  const data = snap.val();
  if (!data || data.sent) return; // 이미 보낸 건 건너뛰기

  const studentUid = data.studentUid;
  if (!studentUid) return;

  try {
    const userSnap = await db.ref(`users/${studentUid}`).get();
    const token = userSnap.val()?.fcmToken;

    if (!token) {
      console.log(`[건너뜀] ${studentUid} - 알림 토큰 없음 (학생이 알림 권한을 허용 안 했을 수 있어요)`);
      return;
    }

    await admin.messaging().send({
      token,
      notification: {
        title: "공부해라 📚",
        body: data.message || "선생님이 콕 찌르셨어요! 오늘 학습 잊지 마세요 🔥"
      },
      webpush: { fcmOptions: { link: "/" } }
    });

    await snap.ref.update({ sent: true, sentAt: Date.now() });
    console.log(`[전송 완료] ${studentUid} 에게 알림 보냄`);
  } catch (e) {
    console.error("[전송 실패]", e.message);
  }
});
