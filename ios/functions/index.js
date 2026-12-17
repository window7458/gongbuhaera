const functions = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
admin.initializeApp();

// 선생님 앱에서 NotificationManager.pokeStudent()가 이 함수를 호출합니다.
// 클라이언트가 FCM 서버 키를 직접 다루지 않도록 반드시 서버(Functions)에서 발송합니다.
exports.pokeStudent = functions.onCall({ region: "asia-northeast3" }, async (request) => {
  const { studentUid, teacherName } = request.data;

  if (!studentUid) {
    throw new functions.HttpsError("invalid-argument", "studentUid가 필요합니다.");
  }

  const userDoc = await admin.firestore().collection("users").doc(studentUid).get();
  const fcmToken = userDoc.data()?.fcmToken;

  if (!fcmToken) {
    throw new functions.HttpsError("not-found", "학생의 알림 토큰을 찾을 수 없습니다.");
  }

  await admin.messaging().send({
    token: fcmToken,
    notification: {
      title: `${teacherName || "선생님"}이(가) 콕 찔렀어요!`,
      body: "오늘 학습이 아직 안 끝났어요. 지금 바로 시작해봐요!",
    },
    apns: {
      payload: { aps: { sound: "default" } },
    },
  });

  return { success: true };
});

// (선택) 매일 자정마다 그날 학습 미완료 학생에게 자동으로 강한 알림을 보내고 싶다면
// firebase-functions/v2/scheduler의 onSchedule로 아래처럼 배치 작업을 추가할 수 있습니다.
//
// const { onSchedule } = require("firebase-functions/v2/scheduler");
// exports.nightlyReminder = onSchedule({ schedule: "0 22 * * *", timeZone: "Asia/Seoul", region: "asia-northeast3" },
//   async () => {
//     // dailyProgress에서 오늘 미완료 학생 조회 후 FCM 일괄 발송
//   });

// ==========================================================================
// 매주 월요일 00:00 (한국 시간) 리그 승급/강등 + weeklyXP 초기화
// 티어(0=브론즈 ~ 4=다이아몬드) 내에서 weeklyXP 기준 상위 1/3 승급, 하위 1/3 강등
// ==========================================================================
const { onSchedule } = require("firebase-functions/v2/scheduler");

exports.weeklyLeagueReset = onSchedule(
  { schedule: "0 0 * * 1", timeZone: "Asia/Seoul", region: "asia-northeast3" },
  async () => {
    const TIER_COUNT = 5; // bronze(0) ~ diamond(4)
    const db = admin.firestore();

    for (let tier = 0; tier < TIER_COUNT; tier++) {
      const snap = await db.collection("users")
        .where("role", "==", "student")
        .where("leagueTier", "==", tier)
        .orderBy("weeklyXP", "desc")
        .get();

      const docs = snap.docs;
      const total = docs.length;
      if (total === 0) continue;

      const promoteCount = Math.min(5, Math.max(1, Math.floor(total / 3)));
      const demoteCount = Math.min(5, Math.max(1, Math.floor(total / 3)));

      const batch = db.batch();
      docs.forEach((doc, index) => {
        let newTier = tier;
        if (tier < TIER_COUNT - 1 && index < promoteCount) {
          newTier = tier + 1; // 승급
        } else if (tier > 0 && index >= total - demoteCount) {
          newTier = tier - 1; // 강등
        }
        batch.update(doc.ref, { leagueTier: newTier, weeklyXP: 0 });
      });
      await batch.commit();
    }

    return null;
  }
);

// ==========================================================================
// 매주 일요일 21:00 (한국 시간) 부모님 알림 체크
// notifyParentEnabled == true인 학생만 대상으로, 최근 7일 중 미완료(isFullyCompleted=false)가
// 3일 이상이면 부모님 번호로 문자 발송
// ==========================================================================
//
// ⚠️ 문자 발송 자체은 Firebase 기능이 아니라서 국내 SMS 서비스(쿨SMS, 알리고 등) 연동이 필요합니다.
// 아래는 쿨SMS(coolsms) 기준 예시입니다. https://coolsms.co.kr 에서 가입 후
// API Key / API Secret 발급받아서 Firebase Functions 환경변수로 등록하세요:
//   firebase functions:config:set coolsms.key="발급받은키" coolsms.secret="발급받은시크릿" coolsms.sender="발신번호(사전등록필요)"
// 그리고 아래에서 npm install coolsms-node-sdk 후 주석 해제해서 쓰시면 됩니다.

exports.weeklyParentNotificationCheck = onSchedule(
  { schedule: "0 21 * * 0", timeZone: "Asia/Seoul", region: "asia-northeast3" },
  async () => {
    const db = admin.firestore();

    const studentsSnap = await db.collection("users")
      .where("role", "==", "student")
      .where("notifyParentEnabled", "==", true)
      .get();

    for (const studentDoc of studentsSnap.docs) {
      const student = studentDoc.data();
      const uid = studentDoc.id;
      if (!student.parentPhone) continue;

      // 최근 7일 dailyProgress 확인
      let incompleteCount = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateKey = d.toISOString().slice(0, 10); // yyyy-MM-dd (KST 보정 필요시 조정)

        const progressDoc = await db.collection("users").doc(uid)
          .collection("dailyProgress").doc(dateKey).get();

        const data = progressDoc.data();
        const vocabPassed = data?.vocabTestPassed === true;
        const grammar = data?.grammarStudied === true;
        const speaking = data?.speakingCompleted && Object.values(data.speakingCompleted).every(v => v === true) && Object.keys(data.speakingCompleted).length > 0;
        const reading = data?.readingCompleted && Object.values(data.readingCompleted).every(v => v === true) && Object.keys(data.readingCompleted).length > 0;
        const listening = data?.listeningCompleted && Object.values(data.listeningCompleted).every(v => v === true) && Object.keys(data.listeningCompleted).length > 0;
        const isComplete = vocabPassed && grammar && speaking && reading && listening;

        if (!isComplete) incompleteCount++;
      }

      if (incompleteCount >= 3) {
        console.log(`${student.name} (${uid}) 학부모 알림 대상 - 미완료 ${incompleteCount}일`);
        await sendParentSMS(student.parentPhone, student.name, incompleteCount);
      }
    }

    return null;
  }
);

// 쿨SMS 연동 함수 (사용하려면 npm install coolsms-node-sdk 후 아래 주석 해제)
async function sendParentSMS(phone, studentName, incompleteCount) {
  /*
  const CoolsmsMessageService = require("coolsms-node-sdk").default;
  const messageService = new CoolsmsMessageService(
    functions.config().coolsms.key,
    functions.config().coolsms.secret
  );
  await messageService.sendOne({
    to: phone.replace(/-/g, ""),
    from: functions.config().coolsms.sender,
    text: `[영어학습 알림] ${studentName} 학생이 이번 주 ${incompleteCount}일 학습을 완료하지 못했습니다. 확인 부탁드립니다.`,
  });
  */
  console.log(`(발송 로직 미설정) ${phone}로 ${studentName} 알림 발송 예정 - 미완료 ${incompleteCount}일`);
}
