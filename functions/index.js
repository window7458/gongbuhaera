const { onValueCreated } = require("firebase-functions/v2/database");
const admin = require("firebase-admin");
admin.initializeApp();

// /pokeRequests/{id} 에 새 항목이 생기면 -> 해당 학생 fcmToken으로 푸시 전송
exports.sendPokeNotification = onValueCreated(
  "/pokeRequests/{pushId}",
  async (event) => {
    const data = event.data.val();
    const studentUid = data.studentUid;
    if (!studentUid) return;

    const userSnap = await admin.database().ref(`users/${studentUid}`).get();
    const token = userSnap.val()?.fcmToken;
    if (!token) return;

    await admin.messaging().send({
      token,
      notification: {
        title: "공부해라 📚",
        body: data.message || "선생님이 콕 찌르셨어요! 오늘 학습 잊지 마세요 🔥"
      },
      webpush: { fcmOptions: { link: "/" } }
    });
  }
);
