import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging.js";
import { vapidKey } from "./firebase-config.js";

// 학생 로그인 시 호출: 알림 권한 요청 + FCM 토큰 저장.
// 선생님이 "콕 찌르기"를 누르면 이 토큰으로 푸시가 전송돼요.
export async function initPush(fbApp, db, ref, update, uid) {
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return;
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;
    const messaging = getMessaging(fbApp);
    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
    if (token) {
      await update(ref(db, `users/${uid}`), { fcmToken: token });
    }
    onMessage(messaging, (payload) => {
      const title = payload.notification?.title || "공부해라";
      const body = payload.notification?.body || "";
      if (window.toastFromPush) window.toastFromPush(`${title}: ${body}`);
    });
  } catch (e) {
    console.warn("푸시 알림 설정 실패:", e);
  }
}
