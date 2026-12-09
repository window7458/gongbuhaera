// Firebase 웹푸시가 백그라운드(앱이 닫혀있을 때)에도 뜨게 해주는 서비스워커.
// 파일명은 반드시 firebase-messaging-sw.js 이고 사이트 루트에 있어야 해요.
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js");

// ⚠️ 아래 값은 js/firebase-config.js에 있는 값과 동일해요.
firebase.initializeApp({
  apiKey: "AIzaSyBmhy997tOlzgo14mi-YzEptgO0wvvS5hQ",
  authDomain: "gongbuhaera-13977.firebaseapp.com",
  databaseURL: "https://gongbuhaera-13977-default-rtdb.firebaseio.com",
  projectId: "gongbuhaera-13977",
  storageBucket: "gongbuhaera-13977.firebasestorage.app",
  messagingSenderId: "287889966982",
  appId: "1:287889966982:web:5803eb16f4a6ea90974e07"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "공부해라";
  const body = payload.notification?.body || "선생님이 콕 찌르셨어요!";
  self.registration.showNotification(title, { body, icon: "icons/icon-192.png" });
});
