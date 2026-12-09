import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js";
import {
  getDatabase, ref, get, set, update, push, remove
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";
import { initPush } from "./push.js";

const fbApp = initializeApp(firebaseConfig);
const auth = getAuth(fbApp);
const db = getDatabase(fbApp);

// ============ 전역 상태 ============
let currentUser = null;
let progress = null;
let todayKey = dateKey(new Date());
let signupMode = false;
let dailyComponentsConfig = { grammar: true, speaking: true, listening: true, reading: true };
let dailyPassagePool = [];
function getDailyComponents() { return dailyComponentsConfig; }
function getDailyPassageAssignment() {
  return dailyPassagePool.find(p => !(progress?.passageMemorized?.[p.id])) || dailyPassagePool[0] || null;
}
async function loadDailySettings() {
  const cfgSnap = await get(ref(db, "settings/dailyComponents"));
  if (cfgSnap.exists()) dailyComponentsConfig = { ...dailyComponentsConfig, ...cfgSnap.val() };
  const psSnap = await get(ref(db, "passages"));
  dailyPassagePool = [];
  if (psSnap.exists()) {
    psSnap.forEach(c => {
      const p = { id: c.key, ...c.val() };
      if (!p.includeInDaily) return;
      const targets = p.targetUids || ["all"];
      const forced = currentUser.name === "Pjy";
      if (forced || targets.includes("all") || targets.includes(currentUser.uid)) dailyPassagePool.push(p);
    });
  }
}
const selectedRole = "student"; // 선생님은 나 혼자라 회원가입은 전부 학생으로 고정

function dateKey(d) {
  const kst = new Date(d.toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
  const y = kst.getFullYear(), m = String(kst.getMonth()+1).padStart(2,"0"), day = String(kst.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

function mountMascot(elId, config, size, moodClass) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.innerHTML = `<div class="mascot ${moodClass||''}">${renderMascotSVG(config, size||140)}</div>`;
}
function getMyMascotConfig() {
  const saved = localStorage.getItem("mascotConfig");
  return saved ? JSON.parse(saved) : { shape: "square", color: "lime", face: "happy" };
}
mountMascot("loadingMascot", getMyMascotConfig(), 100);
mountMascot("authFormMascot", getMyMascotConfig(), 80);

document.getElementById("screen-loading").addEventListener("click", () => {
  showScreen("screen-splash");
});

document.getElementById("heroStartBtn")?.addEventListener("click", () => {
  showScreen("screen-auth");
});

document.getElementById("authBackBtn")?.addEventListener("click", () => {
  showScreen("screen-splash");
});

// ============ 인증 ============
document.getElementById("authToggleBtn").onclick = () => {
  signupMode = !signupMode;
  document.getElementById("nameField").style.display = signupMode ? "block" : "none";
  document.getElementById("authSubmitBtn").textContent = signupMode ? "가입하기" : "로그인";
  document.getElementById("authToggleBtn").textContent = signupMode ? "이미 계정이 있어요" : "계정이 없어요";
};
document.getElementById("nameField").style.display = "none";

document.getElementById("authSubmitBtn").onclick = async () => {
  const email = document.getElementById("inputEmail").value.trim();
  const password = document.getElementById("inputPassword").value;
  const errEl = document.getElementById("authError");
  errEl.style.display = "none";
  try {
    if (signupMode) {
      const name = document.getElementById("inputName").value.trim();
      if (!name || !email || !password) throw new Error("모든 항목을 입력해주세요.");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = cred.user.uid;
      const userData = { uid, name, email, role: selectedRole, createdAt: Date.now() };
      if (selectedRole === "student") {
        userData.xp = 0; userData.weeklyXP = 0; userData.streak = 0; userData.leagueTier = 0; userData.diamonds = 0;
      }
      await set(ref(db, `users/${uid}`), userData);
    } else {
      if (!email || !password) throw new Error("이메일과 비밀번호를 입력해주세요.");
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (e) {
    errEl.textContent = translateAuthError(e.message);
    errEl.style.display = "block";
  }
};
function translateAuthError(msg) {
  if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password")) return "이메일 또는 비밀번호가 올바르지 않아요.";
  if (msg.includes("auth/email-already-in-use")) return "이미 가입된 이메일이에요.";
  if (msg.includes("auth/weak-password")) return "비밀번호는 6자 이상이어야 해요.";
  if (msg.includes("auth/invalid-email")) return "이메일 형식이 올바르지 않아요.";
  return msg;
}

// ============ 로그인 상태 감지 ============
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentUser = null;
    if (!document.getElementById("screen-auth").classList.contains("active")) {
      showScreen("screen-splash");
    }
    return;
  }
  const snap = await get(ref(db, `users/${user.uid}`));
  if (!snap.exists()) { showScreen("screen-splash"); return; }
  currentUser = snap.val();
  currentUser.uid = user.uid;

  if (currentUser.role === "teacher") {
    showScreen("screen-admin");
    initAdmin();
    identifyOneSignalUser(currentUser.uid, "teacher");
  } else {
    showScreen("screen-main");
    await loadProgress();
    await loadDailySettings();
    updateStatusBar();
    initStudentTabs();
    renderTab("home");
    initPush(fbApp, db, ref, update, currentUser.uid);
    identifyOneSignalUser(currentUser.uid, "student");
  }
  checkMissedStudyAlerts();
});
window.toastFromPush = toast;

// 이번 주 3일 이상 학습 안 한 학생이 있으면, 선생님(들) 기기로 자동 알림 전송.
// 학생/선생님 누구든 앱을 열 때마다 조용히 검사해서, 선생님이 매번 들어와서 확인 안 해도 되게 함.
// 같은 주에 이미 보낸 학생은 다시 보내지 않음(weeklyProgress에 발송 기록 저장).
async function checkMissedStudyAlerts() {
  try {
    const keys = getWeekDateKeys();
    const weekKey = keys[0];
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
    const todayIdx = keys.indexOf(todayKey);
    const elapsedKeys = todayIdx >= 0 ? keys.slice(0, todayIdx + 1) : keys;
    if (elapsedKeys.length < 3) return; // 최소 3일은 지나야 "3일 이상 미학습" 판단 가능

    const usersSnap = await get(ref(db, "users"));
    if (!usersSnap.exists()) return;
    const students = [];
    const teacherUids = [];
    usersSnap.forEach(c => {
      const v = c.val();
      if (v.role === "student") students.push({ uid: c.key, ...v });
      if (v.role === "teacher") teacherUids.push(c.key);
    });
    if (teacherUids.length === 0) return;

    for (const s of students) {
      if (s.notifyParentEnabled === false) continue; // 학생별로 알림 꺼둔 경우 건너뜀
      const already = await get(ref(db, `weeklyProgress/${s.uid}/${weekKey}/missedAlertSent`));
      if (already.exists() && already.val() === true) continue;

      const progResults = await Promise.all(elapsedKeys.map(k => get(ref(db, `dailyProgress/${s.uid}/${k}`))));
      let missed = 0;
      progResults.forEach(snap => { if (!(snap.exists() && snap.val().selfStudyDone)) missed++; });

      if (missed >= 3) {
        const message = `[공부해라] ${s.name} 학생이 지난주 3일 이상(${missed}일) 연속학습을 하지 않았습니다. 학생 상세 화면에서 부모님께 문자 보내기 버튼을 눌러주세요.`;
        try {
          await fetch("https://api.onesignal.com/notifications", {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8", "Authorization": `Key ${window.ONESIGNAL_REST_API_KEY}` },
            body: JSON.stringify({
              app_id: window.ONESIGNAL_APP_ID,
              include_aliases: { external_id: teacherUids },
              target_channel: "push",
              headings: { en: "미학습 알림", ko: "미학습 알림" },
              contents: { en: message, ko: message }
            })
          });
        } catch (e) { /* 네트워크 문제 등은 조용히 무시 - 다음 앱 실행 때 다시 시도됨 */ }
        await set(ref(db, `weeklyProgress/${s.uid}/${weekKey}/missedAlertSent`), true);
      }
    }
  } catch (e) { console.warn("미학습 알림 검사 실패:", e); }
}

// OneSignal에 이 기기를 uid로 등록하고 role 태그를 달아둠(대시보드에서 "학생만" 골라 예약 알림 보낼 때 씀)
function identifyOneSignalUser(uid, role) {
  if (!window.OneSignalDeferred) return;
  window.OneSignalDeferred.push(async (OneSignal) => {
    try {
      await OneSignal.login(uid);
      await OneSignal.User.addTags({ role });
      await OneSignal.Notifications.requestPermission();
    } catch (e) {
      console.warn("OneSignal 등록 실패:", e);
    }
  });
}

// ============ 진도 로드/저장 ============
async function loadProgress() {
  const snap = await get(ref(db, `dailyProgress/${currentUser.uid}/${todayKey}`));
  if (snap.exists()) {
    progress = snap.val();
    progress.speakingCompleted = progress.speakingCompleted || {};
    progress.passageMemorized = progress.passageMemorized || {};
    progress.readingCompleted = progress.readingCompleted || {};
    progress.listeningCompleted = progress.listeningCompleted || {};
  } else {
    progress = { date: todayKey, vocabTestPassed: false, vocabTestAttempts: 0, grammarStudied: false,
      speakingCompleted: {}, passageMemorized: {}, readingCompleted: {}, listeningCompleted: {},
      selfStudyDone: false, selfStudyWords: null, xpEarnedToday: 0, celebrationShown: false };
    await set(ref(db, `dailyProgress/${currentUser.uid}/${todayKey}`), progress);
  }
  if (progress.selfStudyDone === undefined) progress.selfStudyDone = false;
  if (progress.selfStudyWords === undefined) progress.selfStudyWords = null;
  if (progress.xpEarnedToday === undefined) progress.xpEarnedToday = 0;
  if (progress.celebrationShown === undefined) progress.celebrationShown = false;
}
async function saveProgress() {
  await set(ref(db, `dailyProgress/${currentUser.uid}/${todayKey}`), progress);
}
function isFullyCompleted(p) {
  if (!p.selfStudyDone) return false;
  const okMap = (m) => m && Object.keys(m).length > 0 && Object.values(m).every(v => v === true);
  const dc = dailyComponentsConfig;
  if (dc.grammar && !p.grammarStudied) return false;
  if (dc.speaking && !okMap(p.speakingCompleted)) return false;
  if (dc.listening && !okMap(p.listeningCompleted)) return false;
  if (dc.reading && !okMap(p.readingCompleted)) return false;
  const passageDaily = dailyPassagePool.find(pg => !(p.passageMemorized?.[pg.id]));
  if (passageDaily) return false;
  return true;
}

// ============ XP / 스트릭 ============
function getYesterdayKey(todayK) {
  const [y, m, d] = todayK.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  const yy = dt.getFullYear(), mm = String(dt.getMonth()+1).padStart(2,"0"), dd = String(dt.getDate()).padStart(2,"0");
  return `${yy}-${mm}-${dd}`;
}
async function awardXP(amount) {
  const userSnap = await get(ref(db, `users/${currentUser.uid}`));
  const u = userSnap.val();
  const newXP = (u.xp||0) + amount;
  const newWeekly = (u.weeklyXP||0) + amount;
  let newStreak = u.streak || 0;
  const lastActive = u.lastActiveDate;
  const streakGrew = lastActive !== todayKey; // 오늘 처음 XP를 받는 경우에만 스트릭 갱신
  if (streakGrew) {
    if (lastActive === getYesterdayKey(todayKey)) newStreak += 1; // 어제도 했으면 연속 +1
    else newStreak = 1; // 어제를 건너뛰었으면(하루 이상 공백) 스트릭 리셋, 오늘부터 1일
  }
  await update(ref(db, `users/${currentUser.uid}`), { xp: newXP, weeklyXP: newWeekly, streak: newStreak, lastActiveDate: todayKey });
  currentUser.xp = newXP; currentUser.weeklyXP = newWeekly; currentUser.streak = newStreak;
  updateStatusBar();
  celebrate(amount);

  progress.xpEarnedToday = (progress.xpEarnedToday || 0) + amount;
  await saveProgress();
  if (streakGrew && [7,14,30,60,100].includes(newStreak)) await awardStreakDiamonds(newStreak);

  if (isFullyCompleted(progress) && !progress.celebrationShown) {
    progress.celebrationShown = true;
    await saveProgress();
    setTimeout(() => showDailyCompletionCelebration(progress.xpEarnedToday), 900);
  }
}

// ============ 일일학습 완료 축하 모달 ============
function showDailyCompletionCelebration(totalXP) {
  const overlay = document.getElementById("celebrateOverlay");
  const face = getTodaysCelebrationFace();
  mountMascot("celebrateMascot", { ...getMyMascotConfig(), face }, 130);
  overlay.classList.add("show");
  spawnConfetti();
  setTimeout(spawnConfetti, 300);

  const numEl = document.getElementById("celebrateXpNum");
  const duration = 900;
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    numEl.textContent = Math.round(eased * totalXP);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const close = () => overlay.classList.remove("show");
  document.getElementById("celebrateCloseBtn").onclick = close;
  overlay.onclick = (e) => { if (e.target === overlay) close(); };
}
async function awardStreakDiamonds(streak) {
  const amounts = { 7: 10, 14: 20, 30: 50, 60: 100, 100: 200 };
  const gained = amounts[streak] || 10;
  const userSnap = await get(ref(db, `users/${currentUser.uid}`));
  const newDiamonds = (userSnap.val()?.diamonds || 0) + gained;
  await update(ref(db, `users/${currentUser.uid}`), { diamonds: newDiamonds });
  currentUser.diamonds = newDiamonds;
  updateStatusBar();
  toast(`💎 ${streak}일 연속학습 달성! 다이아 ${gained}개를 받았어요`);
}
function updateStatusBar() {
  document.getElementById("statStreak").textContent = currentUser.streak || 0;
  document.getElementById("statXP").textContent = currentUser.xp || 0;
  document.getElementById("statDiamonds").textContent = currentUser.diamonds || 0;
  const tiers = ["🥉","🥈","🥇","💠","💎"];
  document.getElementById("statLeague").textContent = tiers[currentUser.leagueTier || 0];
  document.querySelectorAll(".stat-pill").forEach(p => {
    p.classList.remove("bump");
    void p.offsetWidth; // reflow to restart animation
    p.classList.add("bump");
  });
}
function celebrate(xp) {
  toast(`+${xp} XP 획득! 🎉`);
  spawnConfetti();
}
function spawnConfetti() {
  const colors = ["#C6F24E","#FF7EB6","#8FA8FF","#FFD93D"];
  for (let i=0; i<24; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = Math.random()*100 + "vw";
    el.style.width = el.style.height = (6+Math.random()*6)+"px";
    el.style.background = colors[Math.floor(Math.random()*colors.length)];
    el.style.animationDuration = (1.2+Math.random()*1.2)+"s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }
}

// ============ 탭 네비게이션 (학생) ============
function initStudentTabs() {
  document.querySelectorAll("#studentTabbar .tab-btn").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("#studentTabbar .tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderTab(btn.dataset.tab);
    };
  });
}
function renderTab(tab) {
  const el = document.getElementById("mainContent");
  el.innerHTML = "";
  if (tab === "home") renderHomework(el);
  else if (tab === "daily") renderDailyChecklist(el);
  else if (tab === "wordhub") renderWordHub(el);
  else if (tab === "vocab") renderVocab(el);
  else if (tab === "grammar") renderGrammar(el);
  else if (tab === "speaking") renderSpeaking(el);
  else if (tab === "listening") renderListening(el);
  else if (tab === "reading") renderReading(el);
  else if (tab === "passage") renderPassage(el);
  else if (tab === "league") renderLeague(el);
  else if (tab === "shop") renderShop(el);
  else if (tab === "mypage") renderMyPage(el);
}

// ============ 상점 ============
async function renderShop(el) {
  el.innerHTML = `
    <div class="section-title">상점</div>
    <div class="shop-hero">
      <div style="font-family:var(--font-display); font-weight:700; font-size:15px;">내 재화</div>
      <div class="shop-stat-row">
        <div class="shop-stat-chip"><div class="num">⭐ ${currentUser.xp||0}</div><div class="lbl">XP</div></div>
        <div class="shop-stat-chip"><div class="num">💎 ${currentUser.diamonds||0}</div><div class="lbl">다이아</div></div>
      </div>
    </div>
    <div class="section-title">XP를 다이아로 교환</div>
    <div class="card" style="display:flex; gap:8px;">
      <button class="btn outline small" id="exchange2000" style="flex:1;">⭐2000 → 💎10</button>
      <button class="btn outline small" id="exchange5000" style="flex:1;">⭐5000 → 💎30</button>
    </div>
    <div class="section-title" style="margin-top:20px;">다이아 상점 💎</div>
    <div id="shopDiamondList" class="muted">불러오는 중...</div>
    <div class="section-title" style="margin-top:20px;">내 쿠폰함 🎁</div>
    <div id="shopCoupons" class="muted">불러오는 중...</div>
  `;
  document.getElementById("exchange2000").onclick = () => exchangeXpForDiamonds(2000, 10, el, "shop");
  document.getElementById("exchange5000").onclick = () => exchangeXpForDiamonds(5000, 30, el, "shop");
  renderDiamondShop(document.getElementById("shopDiamondList"), el, "shop");
  renderMyCoupons(document.getElementById("shopCoupons"));
}

// ============ 단어학습 허브 ============
function renderWordHub(el) {
  el.innerHTML = `
    <div class="section-title">단어학습</div>
    <div class="list-item" data-wh="today"><div class="li-icon">🔤</div><div class="li-body"><div class="li-title">오늘의 단어 (자율학습)</div><div class="li-sub">듀오링고식 하루 15개</div></div><div class="muted">▶</div></div>
    <div class="list-item" data-wh="book-basic"><div class="li-icon">📗</div><div class="li-body"><div class="li-title">워드마스터 고등 BASIC</div><div class="li-sub">Day 1~30 · 카드암기 + 모의고사</div></div><div class="muted">▶</div></div>
    <div class="list-item" data-wh="book-suneung"><div class="li-icon">📘</div><div class="li-body"><div class="li-title">워드마스터 수능 2000</div><div class="li-sub">Day 1~20 · 카드암기 + 모의고사</div></div><div class="muted">▶</div></div>
    <div class="list-item" data-wh="teacher"><div class="li-icon">⏱️</div><div class="li-body"><div class="li-title">선생님 단어시험</div><div class="li-sub">단어당 15초 · 서술형</div></div><div class="muted">▶</div></div>
  `;
  el.querySelectorAll("[data-wh]").forEach(item => item.onclick = () => {
    const k = item.dataset.wh;
    if (k === "today") { renderTab("vocab"); return; }
    if (k === "book-basic") renderWordBookDays(el, "basic");
    else if (k === "book-suneung") renderWordBookDays(el, "suneung");
    else if (k === "teacher") renderTeacherWordTests(el);
  });
}

function renderWordBookDays(el, bookId) {
  const book = WORD_BOOKS.find(b => b.id === bookId);
  const days = Object.keys(book.days).map(Number).sort((a,b)=>a-b);
  el.innerHTML = `
    <button class="btn outline small" id="whBack" style="margin-bottom:14px;">← 단어학습</button>
    <div class="section-title">${book.title}</div>
    <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:8px;">
      ${days.map(d => `<button class="btn outline small" data-day="${d}">Day ${d}</button>`).join("")}
    </div>
  `;
  document.getElementById("whBack").onclick = () => renderWordHub(el);
  el.querySelectorAll("[data-day]").forEach(b => b.onclick = () => renderWordBookDayMenu(el, book, Number(b.dataset.day)));
}

function renderWordBookDayMenu(el, book, day) {
  el.innerHTML = `
    <button class="btn outline small" id="whBack" style="margin-bottom:14px;">← ${book.title}</button>
    <div class="section-title">Day ${day}</div>
    <div class="muted" style="margin-bottom:14px;">${(book.days[day]||[]).length}개 단어</div>
    <div class="list-item" data-act="study"><div class="li-icon">🗂️</div><div class="li-body"><div class="li-title">카드로 암기하기</div><div class="li-sub">앞: 영어 · 뒤: 뜻</div></div><div class="muted">▶</div></div>
    <div class="list-item" data-act="mock"><div class="li-icon">📝</div><div class="li-body"><div class="li-title">모의고사 보기</div><div class="li-sub">4지선다 · 이 Day 전체</div></div><div class="muted">▶</div></div>
  `;
  document.getElementById("whBack").onclick = () => renderWordBookDays(el, book.id);
  el.querySelector('[data-act="study"]').onclick = () => {
    wordBookStudyState = { book, day, words: book.days[day], index: 0 };
    renderWordBookStudyStep(el);
  };
  el.querySelector('[data-act="mock"]').onclick = () => startMockExam(el, book.id, day);
}

let wordBookStudyState = null;
let wordCardFlipped = false;
function renderWordBookStudyStep(el) {
  const s = wordBookStudyState;
  if (s.index >= s.words.length) {
    el.innerHTML = `
      <div class="text-center" style="padding:30px 0;">
        <div style="font-size:40px;">🎉</div>
        <div class="display" style="margin:10px 0;">Day ${s.day} 완료!</div>
        <button class="btn" id="whDoneBtn">단어학습으로</button>
      </div>`;
    document.getElementById("whDoneBtn").onclick = async () => {
      await awardXP(10);
      renderWordBookDayMenu(el, s.book, s.day);
    };
    return;
  }
  const w = s.words[s.index];
  wordCardFlipped = false;
  el.innerHTML = `
    <div class="muted text-center" style="margin-bottom:6px;">${s.book.title} · Day ${s.day} · ${s.index+1}/${s.words.length}</div>
    <div class="flashcard pop-in" id="whCard" style="cursor:pointer;">
      <div class="fc-word">${w.word}</div>
      <div class="fc-meaning" id="whMeaning" style="display:none;">${w.meaning}</div>
      <div class="fc-hint" id="whHint">👆 탭해서 뜻 보기</div>
    </div>
    <button class="btn outline small" id="whSpeak" style="margin:14px 0;">🔊 발음듣기</button>
    <button class="btn" id="whNext" disabled style="opacity:0.45;">먼저 카드를 탭해보세요</button>
  `;
  const card = document.getElementById("whCard");
  const nextBtn = document.getElementById("whNext");
  card.onclick = () => {
    if (wordCardFlipped) return;
    wordCardFlipped = true;
    document.getElementById("whMeaning").style.display = "block";
    document.getElementById("whHint").textContent = "";
    nextBtn.disabled = false;
    nextBtn.style.opacity = 1;
    nextBtn.textContent = "암기완료 → 다음 단어";
  };
  document.getElementById("whSpeak").onclick = (e) => { e.stopPropagation(); speak(w.word.split(" ")[0].split("(")[0]); };
  nextBtn.onclick = () => { s.index++; renderWordBookStudyStep(el); };
}

// ============ 모의고사 (단어, Day 단위) ============
let mockExamState = null;
function startMockExam(el, bookId, day) {
  const book = WORD_BOOKS.find(b => b.id === bookId);
  const pool = day != null ? (book.days[day] || []) : Object.values(book.days).flat();
  const wholeBookPool = Object.values(book.days).flat();
  const shuffled = shuffleArr(pool.slice());
  const qCount = day != null ? shuffled.length : Math.min(20, shuffled.length);
  const questions = shuffled.slice(0, qCount).map(w => {
    const distractors = shuffleArr(wholeBookPool.filter(x=>x.word!==w.word).slice()).slice(0,3).map(x=>x.meaning);
    const options = shuffleArr([w.meaning, ...distractors]);
    return { word: w.word, answer: w.meaning, options };
  });
  mockExamState = { book, day, questions, index: 0, correct: 0 };
  renderMockExamStep(el);
}

function renderMockExamStep(el) {
  const s = mockExamState;
  if (s.index >= s.questions.length) {
    const pct = Math.round((s.correct / s.questions.length) * 100);
    el.innerHTML = `
      <div class="text-center" style="padding:30px 0;">
        <div style="font-size:40px;">${pct>=80?'🏆':pct>=50?'🎉':'💪'}</div>
        <div class="display" style="margin:10px 0;">${s.correct} / ${s.questions.length} 정답 (${pct}%)</div>
        <button class="btn" id="whMockDone">${s.day!=null ? `Day ${s.day}로` : '단어학습으로'}</button>
      </div>`;
    document.getElementById("whMockDone").onclick = async () => {
      if (s.correct > 0) await awardXP(s.correct * 2);
      if (s.day != null) renderWordBookDayMenu(el, s.book, s.day); else renderWordHub(el);
    };
    return;
  }
  const q = s.questions[s.index];
  el.innerHTML = `
    <div class="muted text-center" style="margin-bottom:6px;">${s.book.title}${s.day!=null?` Day ${s.day}`:''} 모의고사 · ${s.index+1}/${s.questions.length}</div>
    <div class="text-center display" style="font-size:28px; margin-bottom:18px;">${q.word}</div>
    <div id="mockOpts"></div>
    <div id="mockFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>
  `;
  const optsEl = document.getElementById("mockOpts");
  q.options.forEach(o => {
    const b = document.createElement("button");
    b.className = "btn outline";
    b.style.cssText = "display:block; width:100%; margin-bottom:8px; text-align:left; white-space:normal; height:auto; padding:10px 14px;";
    b.textContent = o;
    b.onclick = () => {
      const ok = o === q.answer;
      if (ok) s.correct++;
      document.getElementById("mockFb").textContent = ok ? "정답! 🎉" : `아쉬워요! 정답: ${q.answer}`;
      document.getElementById("mockFb").style.color = ok ? "var(--c-lime-dark)" : "var(--c-red)";
      optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
      setTimeout(() => { s.index++; renderMockExamStep(el); }, 600);
    };
    optsEl.appendChild(b);
  });
}

// ============ 선생님 단어시험 (타이머 서술형) ============
async function renderTeacherWordTests(el) {
  el.innerHTML = `
    <button class="btn outline small" id="whBack" style="margin-bottom:14px;">← 단어학습</button>
    <div class="section-title">선생님 단어시험</div>
    <div id="twList" class="muted">불러오는 중...</div>
  `;
  document.getElementById("whBack").onclick = () => renderWordHub(el);
  const snap = await get(ref(db, "teacherWordTests"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const listEl = document.getElementById("twList");
  if (list.length === 0) { listEl.innerHTML = `<div class="muted">아직 선생님이 출제한 시험이 없어요.</div>`; return; }
  list.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  listEl.innerHTML = list.map(t => {
    const book = WORD_BOOKS.find(b=>b.id===t.bookId);
    return `<div class="list-item" data-test="${t.id}"><div class="li-icon">⏱️</div><div class="li-body"><div class="li-title">${t.title || `${book?.title||''} Day ${t.day}`}</div><div class="li-sub">${book?.title||''} · Day ${t.day} · 단어당 15초 서술형</div></div><div class="muted">▶</div></div>`;
  }).join("");
  listEl.querySelectorAll("[data-test]").forEach(item => item.onclick = () => {
    const t = list.find(x=>x.id===item.dataset.test);
    startTeacherWordTest(el, t);
  });
}

let teacherExamState = null;
function startTeacherWordTest(el, test) {
  const book = WORD_BOOKS.find(b => b.id === test.bookId);
  const words = shuffleArr((book.days[test.day]||[]).slice());
  teacherExamState = { test, book, words, index: 0, correct: 0, timerId: null };
  renderTeacherWordTestStep(el);
}

function renderTeacherWordTestStep(el) {
  const s = teacherExamState;
  if (s.index >= s.words.length) {
    if (s.timerId) clearInterval(s.timerId);
    const pct = Math.round((s.correct / s.words.length) * 100);
    el.innerHTML = `
      <div class="text-center" style="padding:30px 0;">
        <div style="font-size:40px;">${pct>=80?'🏆':pct>=50?'🎉':'💪'}</div>
        <div class="display" style="margin:10px 0;">${s.correct} / ${s.words.length} 정답 (${pct}%)</div>
        <button class="btn" id="twDone">단어학습으로</button>
      </div>`;
    document.getElementById("twDone").onclick = async () => {
      try {
        await push(ref(db, `teacherWordTestResults/${s.test.id}`), {
          studentUid: currentUser.uid, studentName: currentUser.name,
          score: s.correct, total: s.words.length, at: Date.now()
        });
      } catch (e) {}
      if (s.correct > 0) await awardXP(s.correct * 3);
      renderWordHub(el);
    };
    return;
  }
  const w = s.words[s.index];
  let timeLeft = 15;
  el.innerHTML = `
    <div class="muted text-center" style="margin-bottom:6px;">${s.test.title || s.book.title} · ${s.index+1}/${s.words.length}</div>
    <div class="text-center display" style="font-size:30px; margin:14px 0;">${w.word}</div>
    <div class="text-center" style="margin-bottom:14px;"><span id="twTimer" style="font-weight:800; color:var(--c-red); font-size:20px;">⏱ ${timeLeft}</span></div>
    <div class="field"><input type="text" id="twInput" placeholder="뜻을 입력하세요" autofocus></div>
    <button class="btn" id="twSubmit">제출</button>
    <div id="twFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>
  `;
  const timerEl = document.getElementById("twTimer");
  const submit = (auto) => {
    if (s.timerId) clearInterval(s.timerId);
    const val = document.getElementById("twInput").value.trim();
    const ok = !!val && w.meaning.includes(val);
    if (ok) s.correct++;
    document.getElementById("twFb").textContent = ok ? "정답! 🎉" : `${auto?'시간 초과! ':''}정답: ${w.meaning}`;
    document.getElementById("twFb").style.color = ok ? "var(--c-lime-dark)" : "var(--c-red)";
    document.getElementById("twSubmit").disabled = true;
    document.getElementById("twInput").disabled = true;
    setTimeout(() => { s.index++; renderTeacherWordTestStep(el); }, 900);
  };
  document.getElementById("twSubmit").onclick = () => submit(false);
  document.getElementById("twInput").onkeydown = (e) => { if (e.key === "Enter") submit(false); };
  s.timerId = setInterval(() => {
    timeLeft--;
    if (timerEl) timerEl.textContent = `⏱ ${timeLeft}`;
    if (timeLeft <= 0) submit(true);
  }, 1000);
}

// ============ 숙제장 (+ 일일학습 체크리스트 통합) ============
async function renderHomework(el) {
  el.innerHTML = `
    <div id="dailyChecklistHost"></div>
    <div class="section-title" style="margin-top:22px;">숙제장</div>
    <div id="hwList" class="muted">불러오는 중...</div>`;
  renderDailyChecklist(document.getElementById("dailyChecklistHost"));
  const snap = await get(ref(db, "homeworkAssignments"));
  const list = [];
  if (snap.exists()) {
    snap.forEach(c => {
      const v = c.val();
      if (v.studentUid === currentUser.uid || v.studentUid === "all") {
        if (v.dismissedBy && v.dismissedBy[currentUser.uid]) return; // 학생이 직접 지운 항목은 숨김
        const startDate = v.startDate || v.dueDate; // 등록일이 없는 예전 숙제는 마감일부터 노출
        // 등록일부터 마감일(다음 수업일)까지 보이고, 마감이 지나도 미완료면 계속 보임
        if (todayKey >= startDate && (todayKey <= v.dueDate || !v.completed)) list.push({ id: c.key, ...v });
      }
    });
  }
  list.sort((a,b) => a.dueDate.localeCompare(b.dueDate));
  const hwList = document.getElementById("hwList");
  if (list.length === 0) {
    hwList.innerHTML = `<div class="text-center" style="padding:40px 0;"><div style="font-size:36px;">🎈</div><div class="muted">지금 볼 수 있는 숙제가 없어요</div></div>`;
    return;
  }
  hwList.innerHTML = list.map(hw => `
    <div class="list-item" data-hwid="${hw.id}" data-completed="${hw.completed}" data-type="${hw.type||'general'}">
      <div class="li-icon">${hw.completed ? "✅" : (hw.type === "vocab" ? "🔤" : "⬜️")}</div>
      <div class="li-body">
        <div class="li-title" style="${hw.completed ? 'text-decoration:line-through;color:var(--c-text-soft);' : ''}">${hw.title}</div>
        <div class="li-sub">${hw.detail || ""} · 마감 ${hw.dueDate} ${hw.studentUid === "all" ? '<span class="tag pink">전체공통</span>' : ""}</div>
      </div>
      ${hw.type === "vocab" ? `<span class="tag lime">${hw.completed ? "다시 암기" : "암기하기"}</span>` : ""}
      ${hw.completed ? `<button class="btn outline small" data-dismiss="${hw.id}" title="목록에서 지우기">✕</button>` : ""}
    </div>
  `).join("");
  hwList.querySelectorAll("[data-dismiss]").forEach(b => {
    b.onclick = async (e) => {
      e.stopPropagation();
      await update(ref(db, `homeworkAssignments/${b.dataset.dismiss}/dismissedBy`), { [currentUser.uid]: true });
      renderHomework(el);
    };
  });
  hwList.querySelectorAll(".list-item").forEach(item => {
    item.onclick = async () => {
      const id = item.dataset.hwid;
      const hw = list.find(h => h.id === id);
      if (hw.type === "vocab") {
        hwVocabState = { hw, words: (WORD_BOOKS.find(b=>b.id===hw.wordBookId)?.days[hw.wordDay]) || [], mode: "memorize", index: 0, results: {} };
        renderHwVocab(el);
        return;
      }
      const newVal = item.dataset.completed !== "true";
      await update(ref(db, `homeworkAssignments/${id}`), { completed: newVal });
      renderHomework(el);
    };
  });
}

// ============ 숙제로 내준 단어 암기 (선생님 배정) ============
let hwVocabState = null;
function renderHwVocab(el) {
  const s = hwVocabState;
  if (s.mode === "memorize") renderHwVocabMemorize(el, s);
  else if (s.mode === "test") renderHwVocabTest(el, s);
  else renderHwVocabResult(el, s);
}
function renderHwVocabMemorize(el, s) {
  el.innerHTML = `
    <button class="btn outline small" id="hwBack" style="margin-bottom:14px;">← 숙제장으로</button>
    <div class="section-title">${s.hw.title} · 암기하기</div>
    <div class="muted" style="margin-bottom:12px;">전부 훑어본 다음 "테스트 시작"을 눌러주세요. 단어당 15초 안에 뜻을 입력하는 테스트예요.</div>
    <div id="hwMemoList"></div>
    <button class="btn" id="hwStartTestBtn" style="margin-top:16px;">테스트 시작 🔥 (단어당 15초)</button>
  `;
  document.getElementById("hwMemoList").innerHTML = s.words.map(w => `
    <div class="list-item">
      <div class="li-icon">🔊</div>
      <div class="li-body"><div class="li-title">${w.word}</div><div class="li-sub">${w.meaning}</div></div>
    </div>`).join("");
  document.getElementById("hwMemoList").querySelectorAll(".li-icon").forEach((icon,i) => icon.onclick = () => speak(s.words[i].word));
  document.getElementById("hwBack").onclick = () => { hwVocabState = null; renderTab("home"); };
  document.getElementById("hwStartTestBtn").onclick = () => { s.mode = "test"; s.index = 0; s.results = {}; renderHwVocab(el); };
}
let hwVocabTimer = null;
function renderHwVocabTest(el, s) {
  clearInterval(hwVocabTimer);
  if (s.index >= s.words.length) { s.mode = "result"; renderHwVocab(el); return; }
  const w = s.words[s.index];
  let timeLeft = 15;
  el.innerHTML = `
    <div class="text-center muted">${s.index+1} / ${s.words.length}</div>
    <div class="progress-track" style="margin:10px 0 24px;"><div class="progress-fill" style="width:${(s.index/s.words.length)*100}%"></div></div>
    <div class="text-center display" style="font-size:36px; margin-bottom:8px;">${w.word}</div>
    <div class="text-center" style="font-weight:800; font-size:22px; color:var(--c-red); margin-bottom:16px;" id="hwTimer">${timeLeft}초</div>
    <div class="field"><input type="text" id="hwTestInput" placeholder="뜻을 입력하세요" autofocus></div>
    <button class="btn" id="hwTestNextBtn">다음</button>
  `;
  const input = document.getElementById("hwTestInput");
  const timerEl = document.getElementById("hwTimer");
  const next = () => {
    clearInterval(hwVocabTimer);
    s.results[w.word] = input.value;
    s.index++;
    renderHwVocab(el);
  };
  hwVocabTimer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = `${timeLeft}초`;
    if (timeLeft <= 5) timerEl.style.color = "var(--c-red)";
    if (timeLeft <= 0) next();
  }, 1000);
  document.getElementById("hwTestNextBtn").onclick = next;
  input.onkeydown = (e) => { if (e.key === "Enter") next(); };
}
function renderHwVocabResult(el, s) {
  let correct = 0;
  s.words.forEach(w => { const a = (s.results[w.word]||"").trim(); if (a && w.meaning.includes(a)) correct++; });
  const total = s.words.length;
  const passed = total > 0 && correct/total >= 0.8;
  el.innerHTML = `
    <div class="text-center">
      <div class="mascot-wrap" id="hwResultMascot"></div>
      <div class="display" style="font-size:32px; margin:16px 0 6px;">${correct} / ${total} 정답</div>
      <div style="font-weight:700; color:${passed?'var(--c-lime-dark)':'var(--c-red)'}; margin-bottom:24px;">
        ${passed ? "통과했어요! (기준 80%)" : "통과 기준(80%) 미달이에요 - 다시 암기해보세요"}
      </div>
      <button class="btn" id="hwDoneBtn">${passed ? "숙제 완료 처리하고 XP 받기 ⭐" : "다시 암기하기"}</button>
    </div>
  `;
  mountMascot("hwResultMascot", getMyMascotConfig(), 100, passed ? "excited" : "");
  document.getElementById("hwDoneBtn").onclick = async () => {
    if (passed) {
      await update(ref(db, `homeworkAssignments/${s.hw.id}`), { completed: true });
      await awardXP(20);
      hwVocabState = null;
      renderTab("home");
    } else {
      s.mode = "memorize";
      renderHwVocab(el);
    }
  };
}

// ============ 일일학습 체크리스트 ============
function renderDailyChecklist(el) {
  const row = (title, done, locked, tab) => `
    <div class="list-item" data-tab="${tab||''}" style="${tab?'cursor:pointer;':''}">
      <div class="li-icon">${locked ? "🔒" : (done ? "✅" : "⬜️")}</div>
      <div class="li-body">
        <div class="li-title" style="${locked?'color:var(--c-text-soft);':''}">${title}</div>
        ${locked ? '<div class="li-sub" style="color:var(--c-red);">단어 먼저 완료하기!</div>' : ""}
      </div>
      ${tab ? '<div class="muted">▶</div>' : ''}
    </div>`;
  const okMap = (m) => m && Object.keys(m).length > 0 && Object.values(m).every(v => v === true);
  const locked = !progress.selfStudyDone;
  const dc = getDailyComponents();
  const passageDaily = getDailyPassageAssignment();
  el.innerHTML = `
    <div class="section-title">일일학습</div>
    ${row("오늘의 단어 (자율학습)", progress.selfStudyDone, false, "vocab")}
    ${dc.grammar ? row("문법 암기 학습", progress.grammarStudied, locked, "grammar") : ""}
    ${dc.speaking ? row("스피킹 연습", okMap(progress.speakingCompleted), locked, "speaking") : ""}
    ${dc.listening ? row("듣기", okMap(progress.listeningCompleted), locked, "listening") : ""}
    ${dc.reading ? row("독해 해석", okMap(progress.readingCompleted), locked, "reading") : ""}
    ${passageDaily ? row(`지문 암기 (${passageDaily.title})`, !!progress.passageMemorized?.[passageDaily.id], locked, "passage") : ""}
    <div class="card" style="margin-top:16px; display:flex; justify-content:space-between; align-items:center;">
      <span style="font-weight:700;">오늘 학습 완료 여부</span>
      <span style="font-weight:700; color:${isFullyCompleted(progress) ? 'var(--c-lime-dark)' : 'var(--c-red)'};">
        ${isFullyCompleted(progress) ? "완료 ✅" : "미완료"}
      </span>
    </div>
  `;
  el.querySelectorAll("[data-tab]").forEach(item => {
    const t = item.dataset.tab;
    if (!t) return;
    item.onclick = () => {
      if (locked && t !== "vocab") { toast("오늘의 단어부터 완료해주세요!"); return; }
      document.querySelectorAll("#studentTabbar .tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === t));
      renderTab(t);
    };
  });
}

// ============ 오늘의 단어 (자율학습, 듀오링고 스타일) ============
// 월~토: 하루 15개 새 단어를 학습+테스트 한 세션에서 반복 노출.
// 일: 이번주(월~토, 최대 90개) 외운 단어로 시간제한 짝짓기 게임.
function getKstDay(d) { // 0=일 ... 6=토
  return new Date(d.toLocaleString("en-US", { timeZone: "Asia/Seoul" })).getDay();
}
function getWeekDateKeys() { // 이번주 월~토 dateKey 배열 (KST 기준)
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
  const dow = now.getDay(); // 0=일
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const keys = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(now); d.setDate(now.getDate() + mondayOffset + i);
    keys.push(dateKey(d));
  }
  return keys;
}

let selfStudyState = null;
function renderVocab(el) {
  if (getKstDay(new Date()) === 0) { renderSundayMatchGame(el); return; }
  if (!progress.selfStudyWords) {
    const pool = SELF_STUDY_POOL;
    const startIdx = (currentUser.selfStudyIndex || 0) % pool.length;
    let words = pool.slice(startIdx, startIdx + 15);
    if (words.length < 15) words = words.concat(pool.slice(0, 15 - words.length)); // 풀 끝나면 처음부터
    progress.selfStudyWords = words;
    saveProgress();
    const newIdx = (startIdx + 15) % pool.length;
    update(ref(db, `users/${currentUser.uid}`), { selfStudyIndex: newIdx });
    currentUser.selfStudyIndex = newIdx;
  }
  if (progress.selfStudyDone) { renderSelfStudyDone(el); return; }
  if (!selfStudyState || selfStudyState.dateKey !== todayKey) {
    selfStudyState = buildSelfStudyQueue(progress.selfStudyWords);
  }
  renderSelfStudyStep(el);
}

function renderSelfStudyDone(el) {
  el.innerHTML = `
    <div class="text-center" style="padding:30px 0;">
      <div class="mascot-wrap" id="ssDoneMascot"></div>
      <div class="display" style="font-size:22px; margin:14px 0 6px;">오늘의 단어 완료! 🎉</div>
      <div class="muted" style="margin-bottom:20px;">내일 새로운 15개가 기다리고 있어요. 일요일엔 이번 주 단어로 짝짓기 게임!</div>
      <div class="section-title" style="text-align:left;">오늘 배운 단어</div>
      ${(progress.selfStudyWords||[]).map(w => `<div class="list-item"><div class="li-body"><div class="li-title">${w.word}</div><div class="li-sub">${w.meaning}</div></div></div>`).join("")}
    </div>`;
  mountMascot("ssDoneMascot", getMyMascotConfig(), 100, "excited");
}

function buildSelfStudyQueue(words) {
  const queue = [];
  words.forEach(w => queue.push({ kind: "intro", word: w }));
  words.forEach(w => queue.push({ kind: "quiz", word: w, sub: pickQuizType() }));
  const secondPass = words.map(w => ({ kind: "quiz", word: w, sub: pickQuizType() }));
  shuffleArr(secondPass);
  // intro는 앞쪽, quiz는 섞어서 뒤에 이어붙임 (첫 등장 후 바로 1회 + 세션 끝에 다시 1회, 듀오링고처럼 반복)
  const introOnly = queue.slice(0, words.length);
  const firstQuiz = queue.slice(words.length);
  const merged = [];
  for (let i = 0; i < words.length; i++) { merged.push(introOnly[i]); merged.push(firstQuiz[i]); }
  return { dateKey: todayKey, total: merged.length + secondPass.length, done: 0, wrongCount: 0, queue: merged.concat(secondPass) };
}
function pickQuizType() {
  const types = ["mcMeaning", "mcWord", "typeMeaning"];
  return types[Math.floor(Math.random()*types.length)];
}
function shuffleArr(a) { for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function distractorMeanings(word, pool, n) {
  const others = pool.filter(w => w.word !== word.word);
  shuffleArr(others);
  return [word.meaning, ...others.slice(0,n).map(w=>w.meaning)].sort(()=>Math.random()-0.5);
}
function distractorWords(word, pool, n) {
  const others = pool.filter(w => w.word !== word.word);
  shuffleArr(others);
  return [word.word, ...others.slice(0,n).map(w=>w.word)].sort(()=>Math.random()-0.5);
}

function renderSelfStudyStep(el) {
  const s = selfStudyState;
  if (s.queue.length === 0) {
    (async () => {
      progress.selfStudyDone = true;
      await saveProgress();
      await awardXP(Math.max(5, 25 - s.wrongCount));
      renderVocab(el);
    })();
    return;
  }
  const item = s.queue[0];
  const pool = SELF_STUDY_POOL;
  const pct = Math.round((s.done / s.total) * 100);
  const progressBar = `<div class="progress-track" style="margin-bottom:20px;"><div class="progress-fill" style="width:${pct}%"></div></div>`;

  if (item.kind === "intro") {
    el.innerHTML = `
      ${progressBar}
      <div class="flashcard pop-in" style="cursor:default;">
        <div class="fc-word">${item.word.word}</div>
        <div class="fc-meaning">${item.word.meaning}</div>
      </div>
      <button class="btn outline small" id="ssSpeak" style="margin:14px 0;">🔊 발음듣기</button>
      <button class="btn" id="ssNext">알겠어요, 다음</button>
    `;
    document.getElementById("ssSpeak").onclick = () => speak(item.word.word);
    document.getElementById("ssNext").onclick = () => { s.queue.shift(); s.done++; renderSelfStudyStep(el); };
    return;
  }

  // quiz — 틀리면 정답을 보여주지 않고 같은 문제를 다시 풀 때까지 반복. 맞아야만 다음으로 진행.
  const advance = (correct) => {
    if (!correct) { s.wrongCount++; renderSelfStudyStep(el); return; }
    s.queue.shift(); s.done++;
    renderSelfStudyStep(el);
  };

  if (item.sub === "mcMeaning") {
    const opts = distractorMeanings(item.word, pool, 3);
    el.innerHTML = `${progressBar}
      <div class="text-center muted" style="margin-bottom:6px;">이 단어의 뜻은?</div>
      <div class="text-center display" style="font-size:32px; margin-bottom:18px;">${item.word.word}</div>
      <div id="ssOpts"></div><div id="ssFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const optsEl = document.getElementById("ssOpts");
    opts.forEach(o => {
      const b = document.createElement("button");
      b.className = "btn outline"; b.style.cssText = "display:block; width:100%; margin-bottom:8px;";
      b.textContent = o;
      b.onclick = () => {
        const ok = o === item.word.meaning;
        if (ok) {
          document.getElementById("ssFb").textContent = "정답! 🎉";
          document.getElementById("ssFb").style.color = "var(--c-lime-dark)";
          optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
          setTimeout(() => advance(true), 500);
        } else {
          document.getElementById("ssFb").textContent = "아쉬워요! 다시 골라보세요.";
          document.getElementById("ssFb").style.color = "var(--c-red)";
          b.disabled = true;
          advance(false);
        }
      };
      optsEl.appendChild(b);
    });
  } else if (item.sub === "mcWord") {
    const opts = distractorWords(item.word, pool, 3);
    el.innerHTML = `${progressBar}
      <div class="text-center muted" style="margin-bottom:6px;">이 뜻에 맞는 단어는?</div>
      <div class="text-center display" style="font-size:22px; margin-bottom:18px;">${item.word.meaning}</div>
      <div id="ssOpts"></div><div id="ssFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const optsEl = document.getElementById("ssOpts");
    opts.forEach(o => {
      const b = document.createElement("button");
      b.className = "btn outline"; b.style.cssText = "display:block; width:100%; margin-bottom:8px;";
      b.textContent = o;
      b.onclick = () => {
        const ok = o === item.word.word;
        if (ok) {
          document.getElementById("ssFb").textContent = "정답! 🎉";
          document.getElementById("ssFb").style.color = "var(--c-lime-dark)";
          optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
          setTimeout(() => advance(true), 500);
        } else {
          document.getElementById("ssFb").textContent = "아쉬워요! 다시 골라보세요.";
          document.getElementById("ssFb").style.color = "var(--c-red)";
          b.disabled = true;
          advance(false);
        }
      };
      optsEl.appendChild(b);
    });
  } else { // typeMeaning
    el.innerHTML = `${progressBar}
      <div class="text-center muted" style="margin-bottom:6px;">뜻을 입력하세요</div>
      <div class="text-center display" style="font-size:32px; margin-bottom:18px;">${item.word.word}</div>
      <div class="field"><input type="text" id="ssTypeInput" autofocus></div>
      <button class="btn" id="ssTypeSubmit">확인</button>
      <div id="ssFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const submit = () => {
      const val = document.getElementById("ssTypeInput").value.trim();
      const ok = val && item.word.meaning.includes(val);
      const fb = document.getElementById("ssFb");
      if (ok) {
        fb.textContent = "정답! 🎉"; fb.style.color = "var(--c-lime-dark)";
        document.getElementById("ssTypeSubmit").disabled = true;
        setTimeout(() => advance(true), 500);
      } else {
        fb.textContent = "아쉬워요! 다시 입력해보세요.";
        fb.style.color = "var(--c-red)";
        document.getElementById("ssTypeInput").value = "";
        document.getElementById("ssTypeInput").focus();
        advance(false);
      }
    };
    document.getElementById("ssTypeSubmit").onclick = submit;
    document.getElementById("ssTypeInput").onkeydown = (e) => { if (e.key==="Enter") submit(); };
  }
}

// ============ 일요일: 불타는 짝짓기 ============
let sundayGameState = null;
async function renderSundayMatchGame(el) {
  el.innerHTML = `<div class="text-center muted">이번 주 단어 불러오는 중...</div>`;
  const keys = getWeekDateKeys();
  const weekKey = keys[0];
  const doneSnap = await get(ref(db, `weeklyProgress/${currentUser.uid}/${weekKey}/sundayMatchDone`));
  if (doneSnap.exists() && doneSnap.val() === true) {
    el.innerHTML = `<div class="text-center" style="padding:40px 0;"><div style="font-size:40px;">✅</div><div class="display" style="margin:12px 0;">이번 주 짝짓기 완료!</div>
      <div class="muted">이번 주에 나온 단어를 모두 맞혔어요. 다음 주에 다시 도전해보세요!</div></div>`;
    return;
  }
  const results = await Promise.all(keys.map(k => get(ref(db, `dailyProgress/${currentUser.uid}/${k}`))));
  let words = [];
  results.forEach(snap => { if (snap.exists() && snap.val().selfStudyWords) words = words.concat(snap.val().selfStudyWords); });
  // 중복 제거
  const seen = new Set(); words = words.filter(w => seen.has(w.word) ? false : (seen.add(w.word), true));
  if (words.length === 0) {
    el.innerHTML = `<div class="text-center" style="padding:40px 0;"><div style="font-size:40px;">🔥</div><div class="display" style="margin:12px 0;">불타는 짝짓기</div>
      <div class="muted">이번 주에 외운 단어가 아직 없어요. 월~토 "오늘단어"를 먼저 완료해보세요!</div></div>`;
    return;
  }
  if (!sundayGameState || sundayGameState.weekKey !== weekKey) {
    // 각 단어는 최대 2번까지만 등장 (맞히면 그 즉시 나머지 사본도 제거되어 조기 종료됨)
    let pool = shuffleArr(words.concat(words).map(w => ({ ...w })));
    sundayGameState = { weekKey, remainingWords: new Set(words.map(w=>w.word)), pool, batchIndex: 0, batches: chunk(pool, 8), correct: 0, wrong: 0 };
  }
  renderMatchBatch(el);
}
function chunk(arr, size) { const out=[]; for(let i=0;i<arr.length;i+=size) out.push(arr.slice(i,i+size)); return out; }

let matchTimer = null, matchTimeLeft = 0;
function renderMatchBatch(el) {
  const g = sundayGameState;
  clearInterval(matchTimer);
  if (g.remainingWords.size === 0 || g.batchIndex >= g.batches.length) {
    el.innerHTML = `
      <div class="text-center" style="padding:20px 0;">
        <div class="mascot-wrap" id="sgDoneMascot"></div>
        <div class="display" style="font-size:22px; margin:14px 0 6px;">이번 주 짝짓기 완료! 🔥</div>
        <div style="margin-bottom:20px;">정답 ${g.correct} · 오답 ${g.wrong}</div>
        <button class="btn" id="sgClaimBtn">XP 받기 ⭐</button>
      </div>`;
    mountMascot("sgDoneMascot", getMyMascotConfig(), 100, "excited");
    document.getElementById("sgClaimBtn").onclick = async () => {
      await awardXP(Math.max(10, g.correct * 2 - g.wrong));
      await set(ref(db, `weeklyProgress/${currentUser.uid}/${g.weekKey}/sundayMatchDone`), true);
      sundayGameState = null;
      renderVocab(document.getElementById("mainContent"));
    };
    return;
  }
  // 이미 학습 완료된(맞힌) 단어의 남은 사본은 이번 배치에서 건너뜀
  let batch = g.batches[g.batchIndex].filter(w => g.remainingWords.has(w.word));
  if (batch.length === 0) { g.batchIndex++; renderMatchBatch(el); return; }
  const wordCol = shuffleArr(batch.map(w => w.word).slice());
  const meaningCol = shuffleArr(batch.map(w => w.meaning).slice());
  let selectedWord = null, selectedMeaning = null, matched = new Set();
  matchTimeLeft = 60;
  el.innerHTML = `
    <div class="text-center muted">배치 ${g.batchIndex+1} / ${g.batches.length} · 정답 ${g.correct} 오답 ${g.wrong}</div>
    <div class="text-center" style="font-weight:800; font-size:20px; color:var(--c-red); margin:6px 0 14px;" id="sgTimer">${matchTimeLeft}초</div>
    <div style="display:flex; gap:10px;">
      <div style="flex:1;" id="sgWordCol"></div>
      <div style="flex:1;" id="sgMeaningCol"></div>
    </div>
  `;
  const timerEl = document.getElementById("sgTimer");
  matchTimer = setInterval(() => {
    matchTimeLeft--;
    timerEl.textContent = `${matchTimeLeft}초`;
    if (matchTimeLeft <= 0) { clearInterval(matchTimer); g.batchIndex++; renderMatchBatch(el); }
  }, 1000);

  const wordColEl = document.getElementById("sgWordCol");
  const meaningColEl = document.getElementById("sgMeaningCol");
  function draw() {
    wordColEl.innerHTML = wordCol.map(w => `<button class="btn outline small match-chip" data-w="${w}" style="display:block; width:100%; margin-bottom:8px; ${matched.has(w)?'opacity:0.25;pointer-events:none;':''}">${w}</button>`).join("");
    meaningColEl.innerHTML = meaningCol.map(m => `<button class="btn outline small match-chip" data-m="${m}" style="display:block; width:100%; margin-bottom:8px; font-size:11.5px; ${[...matched].some(w=>batch.find(b=>b.word===w)?.meaning===m)?'opacity:0.25;pointer-events:none;':''}">${m}</button>`).join("");
    wordColEl.querySelectorAll("[data-w]").forEach(b => b.onclick = () => selectWord(b.dataset.w, b));
    meaningColEl.querySelectorAll("[data-m]").forEach(b => b.onclick = () => selectMeaning(b.dataset.m, b));
  }
  function selectWord(w, b) {
    wordColEl.querySelectorAll("[data-w]").forEach(x=>x.classList.remove("lime"));
    b.classList.add("lime"); selectedWord = w; tryMatch();
  }
  function selectMeaning(m, b) {
    meaningColEl.querySelectorAll("[data-m]").forEach(x=>x.classList.remove("lime"));
    b.classList.add("lime"); selectedMeaning = m; tryMatch();
  }
  function tryMatch() {
    if (!selectedWord || !selectedMeaning) return;
    const correct = batch.find(b => b.word === selectedWord)?.meaning === selectedMeaning;
    if (correct) { matched.add(selectedWord); g.correct++; g.remainingWords.delete(selectedWord); } else { g.wrong++; }
    selectedWord = null; selectedMeaning = null;
    draw();
    if (matched.size === batch.length) { clearInterval(matchTimer); g.batchIndex++; renderMatchBatch(el); }
  }
  draw();
}

function speak(text, lang) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang || "en-US";
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ============ 문법 ============
let grammarState = { tab: "notes", openedTopics: new Set() };
function renderGrammar(el) {
  if (!progress.grammarStudied && !grammarState.skipDaily) { renderDailyGrammarQuiz(el); return; }
  el.innerHTML = `
    <div style="display:flex; gap:8px; margin-bottom:16px;">
      <button class="btn ${grammarState.tab==='notes'?'':'outline'} small" data-gt="notes" style="flex:1;">문법노트</button>
      <button class="btn ${grammarState.tab==='fillblank'?'':'outline'} small" data-gt="fillblank" style="flex:1;">빈칸채우기</button>
    </div>
    <div id="grammarBody"></div>
  `;
  el.querySelectorAll("[data-gt]").forEach(b => b.onclick = () => { grammarState.tab = b.dataset.gt; renderGrammar(el); });
  const body = document.getElementById("grammarBody");
  if (grammarState.tab === "notes") renderGrammarNotes(body);
  else renderFillBlankList(body);
}

let dailyGrammarQuizState = null;
function renderDailyGrammarQuiz(el) {
  if (!dailyGrammarQuizState || dailyGrammarQuizState.dateKey !== todayKey) {
    const pool = [...GRAMMAR_RECALL_QUESTIONS].sort(() => Math.random()-0.5).slice(0, 3);
    dailyGrammarQuizState = { dateKey: todayKey, queue: pool, index: 0, correct: 0, hintUsed: false, answerUsedCount: 0 };
  }
  const s = dailyGrammarQuizState;
  if (s.index >= s.queue.length) {
    const xp = s.answerUsedCount > 0 ? Math.max(4, Math.round(15 * 0.5)) : 15;
    el.innerHTML = `
      <div class="text-center" style="padding:20px 0;">
        <div class="mascot-wrap" id="gqDoneMascot"></div>
        <div class="display" style="font-size:22px; margin:14px 0 6px;">문법 서술형 완료!</div>
        <div style="margin-bottom:20px;">${s.correct} / ${s.queue.length} 정답${s.answerUsedCount>0 ? ` · 답지보기 ${s.answerUsedCount}회 (XP 절반)` : ""}</div>
        <button class="btn" id="gqDoneBtn">완료 처리하고 XP ${xp} 받기 ⭐</button>
      </div>`;
    mountMascot("gqDoneMascot", getMyMascotConfig(), 100, "excited");
    document.getElementById("gqDoneBtn").onclick = async () => {
      progress.grammarStudied = true;
      await saveProgress();
      await awardXP(xp);
      renderTab("grammar");
    };
    return;
  }
  const q = s.queue[s.index];
  s.hintUsed = false;
  el.innerHTML = `
    <div class="muted" style="margin-bottom:6px;">일일 문법 서술형 · ${s.index+1} / ${s.queue.length}</div>
    <div class="section-title" style="margin-bottom:14px;">${q.prompt}</div>
    <div class="field"><textarea id="gqInput" rows="3" placeholder="아는 대로 써보세요 (콤마나 줄바꿈으로 구분)"></textarea></div>
    <div id="gqFb" style="margin-bottom:10px; font-weight:700;"></div>
    <div id="gqActions">
      <button class="btn" id="gqCheck">채점하기</button>
    </div>
  `;
  const check = () => {
    const input = document.getElementById("gqInput").value.toLowerCase();
    const tokens = input.split(/[,\n]/).map(t=>t.trim()).filter(Boolean);
    const matched = q.answers.filter(a => tokens.some(t => t.includes(a.toLowerCase()) || a.toLowerCase().includes(t)));
    const ok = matched.length >= Math.min(2, q.answers.length) || matched.length / q.answers.length >= 0.5;
    const fb = document.getElementById("gqFb");
    const actions = document.getElementById("gqActions");
    if (ok) {
      fb.style.color = "var(--c-lime-dark)";
      fb.textContent = "잘했어요! 🎉";
      s.correct++;
      actions.innerHTML = `<button class="btn" id="gqNext">다음</button>`;
      document.getElementById("gqNext").onclick = () => { s.index++; renderDailyGrammarQuiz(el); };
    } else {
      fb.style.color = "var(--c-red)";
      fb.textContent = "아쉬워요, 다시 써보세요.";
      if (!s.hintUsed) {
        actions.innerHTML = `<button class="btn" id="gqCheck2">다시 채점</button> <button class="btn outline small" id="gqHint" style="margin-left:6px;">💡 힌트보기</button>`;
        document.getElementById("gqHint").onclick = () => {
          s.hintUsed = true;
          const hintText = `키워드 ${q.answers.length}개, 첫 글자: ${q.answers.map(a=>a[0]).join(", ")}`;
          fb.innerHTML += `<div class="muted" style="font-weight:400; margin-top:6px; font-size:13px;">💡 ${hintText}</div>`;
          actions.innerHTML = `<button class="btn" id="gqCheck2">다시 채점</button> <button class="btn outline small" id="gqReveal" style="margin-left:6px;">📖 답지보기</button>`;
          document.getElementById("gqCheck2").onclick = check;
          document.getElementById("gqReveal").onclick = () => {
            s.answerUsedCount++;
            fb.innerHTML += `<div class="muted" style="font-weight:400; margin-top:6px; font-size:13px;">정답: ${q.answers.join(", ")} (답지를 봐서 이 문제 XP는 절반이에요)</div>`;
            actions.innerHTML = `<button class="btn" id="gqNext">다음</button>`;
            document.getElementById("gqNext").onclick = () => { s.index++; renderDailyGrammarQuiz(el); };
          };
        };
        document.getElementById("gqCheck2").onclick = check;
      } else {
        actions.innerHTML = `<button class="btn" id="gqCheck2">다시 채점</button> <button class="btn outline small" id="gqReveal" style="margin-left:6px;">📖 답지보기</button>`;
        document.getElementById("gqCheck2").onclick = check;
        document.getElementById("gqReveal").onclick = () => {
          s.answerUsedCount++;
          fb.innerHTML += `<div class="muted" style="font-weight:400; margin-top:6px; font-size:13px;">정답: ${q.answers.join(", ")} (답지를 봐서 이 문제 XP는 절반이에요)</div>`;
          actions.innerHTML = `<button class="btn" id="gqNext">다음</button>`;
          document.getElementById("gqNext").onclick = () => { s.index++; renderDailyGrammarQuiz(el); };
        };
      }
    }
  };
  document.getElementById("gqCheck").onclick = check;
}

function renderGrammarNotes(body) {
  body.innerHTML = GRAMMAR_TOPICS.map(topic => `
    <div class="card" style="padding:0; overflow:hidden;">
      <div class="li-title" data-topic="${topic.id}" style="padding:16px 18px; cursor:pointer; display:flex; align-items:center; gap:10px; font-size:15px;">
        <span style="font-size:20px;">${topic.icon}</span>${topic.title}
        <span style="margin-left:auto;">${grammarState.openedTopics.has(topic.id) ? "▲" : "▼"}</span>
      </div>
      <div id="topic-${topic.id}" style="display:${grammarState.openedTopics.has(topic.id)?'block':'none'}; padding:0 18px 16px;">
        ${topic.sections.map(s => `
          <div style="margin-bottom:14px;">
            <div style="color:var(--c-periwinkle-dark); font-weight:700; font-size:13.5px; margin-bottom:4px;">${s.h}</div>
            <div style="font-size:13.5px; color:var(--c-text); line-height:1.6;">${s.body}</div>
            ${s.ex ? `<div style="font-size:12.5px; color:var(--c-text-soft); font-style:italic; margin-top:4px;">${s.ex}</div>` : ""}
            ${s.cf ? `<div style="font-size:12px; color:var(--c-red); border-left:3px solid var(--c-red); padding-left:8px; margin-top:4px;">cf) ${s.cf}</div>` : ""}
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");
  body.querySelectorAll("[data-topic]").forEach(t => {
    t.onclick = () => {
      const id = t.dataset.topic;
      if (grammarState.openedTopics.has(id)) grammarState.openedTopics.delete(id);
      else grammarState.openedTopics.add(id);
      checkGrammarComplete();
      renderGrammarNotes(body);
    };
  });
}

async function checkGrammarComplete() {
  if (grammarState.openedTopics.size >= GRAMMAR_TOPICS.length && !progress.grammarStudied) {
    progress.grammarStudied = true;
    await saveProgress();
    await awardXP(15);
  }
}

function renderFillBlankList(body) {
  body.innerHTML = FILL_BLANK.map((ex, i) => `
    <div class="list-item" data-fb="${i}">
      <div class="li-icon">✏️</div>
      <div class="li-body"><div class="li-title">${ex.concept}</div><div class="li-sub">${ex.pattern}</div></div>
    </div>`).join("");
  body.querySelectorAll("[data-fb]").forEach(item => item.onclick = () => renderFillBlankPractice(body, FILL_BLANK[item.dataset.fb]));
}

function renderFillBlankPractice(body, ex) {
  body.innerHTML = `
    <button class="btn outline small" id="fbBack" style="margin-bottom:14px;">← 목록으로</button>
    <div class="display" style="font-size:18px; margin-bottom:8px;">${ex.concept}</div>
    <div style="font-size:17px; line-height:1.8; margin-bottom:16px;" id="fbSentence"></div>
    <div class="muted" style="margin-bottom:16px;">${ex.translation}</div>
    <div id="fbFeedback" style="margin-bottom:12px; font-weight:700;"></div>
    <button class="btn" id="fbCheck">채점하기</button>
  `;
  const sentEl = document.getElementById("fbSentence");
  sentEl.innerHTML = "";
  ex.parts.forEach((part, i) => {
    sentEl.appendChild(document.createTextNode(part));
    if (i < ex.blanks.length) {
      const inp = document.createElement("input");
      inp.type = "text"; inp.style.cssText = "width:100px; border:2px solid var(--c-border); border-radius:8px; padding:4px 8px; font-weight:700; color:var(--c-periwinkle-dark); margin:0 4px;";
      inp.dataset.blank = i;
      sentEl.appendChild(inp);
    }
  });
  document.getElementById("fbBack").onclick = () => renderFillBlankList(body);
  document.getElementById("fbCheck").onclick = async () => {
    const inputs = sentEl.querySelectorAll("input");
    let allCorrect = true;
    inputs.forEach((inp, i) => {
      const correct = ex.blanks[i].toLowerCase().split("/").map(s=>s.trim());
      if (!correct.includes(inp.value.trim().toLowerCase())) allCorrect = false;
    });
    const fb = document.getElementById("fbFeedback");
    if (allCorrect) {
      fb.textContent = "정답이에요! 🎉"; fb.style.color = "var(--c-lime-dark)";
      await awardXP(5);
    } else {
      fb.textContent = "다시 확인해보세요"; fb.style.color = "var(--c-red)";
    }
  };
}

// ============ 스피킹 (쉐도잉) ============
// 발음 연습 / 상황별 표현을 직접 고르지 않고, 매번 랜덤으로 섞어서 제공
let speakingState = { items: [], index: 0, recorder: null, recording: false, recordedIndices: new Set() };
function randomSpeakingMix(count) {
  const exprPool = EXPRESSION_CATEGORIES.flatMap((c,ci) => c.items.map((it,i) => ({ text: it.en, meaning: it.kr, note: c.category, level: "expr", id: `ex-${ci}-${i}` })));
  const wholePool = SPEAKING_ITEMS.concat(exprPool);
  return shuffleArr(wholePool.slice()).slice(0, count || 8);
}
function renderSpeaking(el) {
  el.innerHTML = `<div id="spBody"></div>`;
  renderSpeakingPractice(document.getElementById("spBody"));
}

function renderSpeakingPractice(el) {
  if (speakingState.items.length === 0) speakingState.items = randomSpeakingMix(8);
  if (speakingState.index >= speakingState.items.length) {
    el.innerHTML = `
      <div class="text-center">
        <div class="mascot-wrap" id="spDoneMascot"></div>
        <div class="display" style="font-size:22px; margin:14px 0;">스피킹 연습 완료!</div>
        <button class="btn" id="spCompleteBtn">완료 저장 ⭐</button>
      </div>`;
    mountMascot("spDoneMascot", getMyMascotConfig(), 100, "excited");
    document.getElementById("spCompleteBtn").onclick = async () => {
      progress.speakingCompleted[todayKey] = true;
      await saveProgress();
      await awardXP(15);
      speakingState.items = []; speakingState.index = 0; speakingState.recordedIndices = new Set();
      renderTab("speaking");
    };
    return;
  }
  const item = speakingState.items[speakingState.index];
  const hasRecording = speakingState.recordedIndices.has(speakingState.index);
  el.innerHTML = `
    <div class="text-center muted">${speakingState.index+1} / ${speakingState.items.length}</div>
    <div class="tag ${item.level==='word'?'lime':'pink'}" style="margin:8px 0;">${item.level==='word'?'단어 발음':'문장 낭독'}</div>
    <div class="display" style="font-size:${item.level==='word'?'28px':'19px'}; margin:10px 0;">${item.text}</div>
    <div class="muted" style="margin-bottom:6px;">${item.meaning}</div>
    <div style="font-size:12px; color:var(--c-periwinkle-dark); margin-bottom:20px;">💡 ${item.note}</div>
    <button class="btn outline" id="spListen" style="margin-bottom:14px;">🔊 원어민 발음 듣기</button>
    <div class="card text-center" style="margin-bottom:14px;">
      <button class="btn pink" id="spRecord">🎙 따라 녹음하기</button>
      <div id="spPlaybackArea" style="margin-top:10px;"></div>
    </div>
    <div class="card text-center" style="margin-bottom:14px;">
      <button class="btn outline" id="spAssess">🎯 AI 발음 채점하기</button>
      <div id="spAssessArea" style="margin-top:10px;"></div>
    </div>
    ${!hasRecording ? `<div class="muted" style="text-align:center; margin-bottom:8px; font-size:12px;">먼저 녹음을 해야 다음으로 넘어갈 수 있어요</div>` : ""}
    <button class="btn" id="spNext" ${hasRecording ? "" : "disabled"}>다음</button>
  `;
  document.getElementById("spListen").onclick = () => speak(item.text, "en-US");
  document.getElementById("spRecord").onclick = () => toggleRecording();
  document.getElementById("spAssess").onclick = () => runPronunciationAssessment(item.text);
  document.getElementById("spNext").onclick = () => { speakingState.index++; renderSpeakingPractice(el); };
}

// ============ Azure AI Speech 발음 평가 ============
async function runPronunciationAssessment(referenceText) {
  const area = document.getElementById("spAssessArea");
  if (!window.SpeechSDK) {
    area.innerHTML = `<div class="muted" style="font-size:12px;">발음 채점 기능을 불러오지 못했어요. 인터넷 연결을 확인해주세요.</div>`;
    return;
  }
  if (!window.AZURE_SPEECH_KEY || window.AZURE_SPEECH_KEY.includes("여기에")) {
    area.innerHTML = `<div class="muted" style="font-size:12px;">발음 채점은 아직 설정 전이에요. (js/azure-config.js에 Azure Speech Key를 넣어주세요)</div>`;
    return;
  }
  area.innerHTML = `<div class="muted" style="font-size:12px;">🎙 지금 말해주세요! (마이크로 바로 녹음돼요)</div>`;
  try {
    const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(window.AZURE_SPEECH_KEY, window.AZURE_SPEECH_REGION);
    speechConfig.speechRecognitionLanguage = "en-US";
    const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
    const pronunciationConfig = new SpeechSDK.PronunciationAssessmentConfig(
      referenceText,
      SpeechSDK.PronunciationAssessmentGradingSystem.HundredMark,
      SpeechSDK.PronunciationAssessmentGranularity.Word,
      true
    );
    const recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);
    pronunciationConfig.applyTo(recognizer);
    recognizer.recognizeOnceAsync(
      (result) => {
        if (result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
          const pa = SpeechSDK.PronunciationAssessmentResult.fromResult(result);
          const scoreColor = (v) => v >= 80 ? "var(--c-lime-dark)" : v >= 60 ? "#c98a1a" : "var(--c-red)";
          area.innerHTML = `
            <div style="display:flex; justify-content:space-around; margin-top:8px;">
              <div><div style="font-size:22px; font-weight:800; color:${scoreColor(pa.pronunciationScore)}">${Math.round(pa.pronunciationScore)}</div><div class="muted" style="font-size:11px;">종합</div></div>
              <div><div style="font-size:22px; font-weight:800; color:${scoreColor(pa.accuracyScore)}">${Math.round(pa.accuracyScore)}</div><div class="muted" style="font-size:11px;">정확도</div></div>
              <div><div style="font-size:22px; font-weight:800; color:${scoreColor(pa.fluencyScore)}">${Math.round(pa.fluencyScore)}</div><div class="muted" style="font-size:11px;">유창성</div></div>
              <div><div style="font-size:22px; font-weight:800; color:${scoreColor(pa.completenessScore)}">${Math.round(pa.completenessScore)}</div><div class="muted" style="font-size:11px;">완성도</div></div>
            </div>`;
        } else {
          area.innerHTML = `<div class="muted" style="font-size:12px;">잘 못 알아들었어요. 조금 더 크고 또렷하게 다시 말해보세요.</div>`;
        }
        recognizer.close();
      },
      (err) => {
        area.innerHTML = `<div class="muted" style="font-size:12px;">채점 중 오류가 발생했어요: ${err}</div>`;
        recognizer.close();
      }
    );
  } catch (e) {
    area.innerHTML = `<div class="muted" style="font-size:12px;">마이크 접근에 실패했어요. 브라우저 권한을 확인해주세요.</div>`;
  }
}

async function toggleRecording() {
  const btn = document.getElementById("spRecord");
  if (!speakingState.recording) {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      toast("마이크 권한이 필요해요. 브라우저 설정에서 마이크 접근을 허용해주세요.");
      return;
    }
    try {
      // iOS Safari는 webm을 지원하지 않는 경우가 많아서, 지원되는 형식을 찾아서 사용
      const candidates = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
      const mimeType = candidates.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: mr.mimeType || "audio/mp4" });
        const url = URL.createObjectURL(blob);
        speakingState.recordedIndices.add(speakingState.index);
        document.getElementById("spPlaybackArea").innerHTML = `
          <audio controls src="${url}" style="width:100%; margin-top:8px;"></audio>
          <div class="muted" style="margin-top:6px;">내 목소리 들어보고 원어민 발음이랑 비교해보세요!</div>`;
        stream.getTracks().forEach(t => t.stop());
        const nextBtn = document.getElementById("spNext");
        if (nextBtn) nextBtn.disabled = false;
        const hint = document.querySelector("#spBody .muted[style*='text-align:center']");
        if (hint) hint.remove();
      };
      mr.onerror = (e) => {
        toast("녹음 중 오류가 발생했어요. 다시 시도해주세요.");
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start();
      speakingState.recorder = mr;
      speakingState.recording = true;
      btn.textContent = "⏹ 녹음 중지"; btn.classList.add("red"); btn.classList.remove("pink");
    } catch (e) {
      toast("이 브라우저에서는 녹음 기능을 지원하지 않아요. (" + (e.message || e) + ")");
      stream.getTracks().forEach(t => t.stop());
    }
  } else {
    speakingState.recorder.stop();
    speakingState.recording = false;
    const btn2 = document.getElementById("spRecord");
    btn2.textContent = "🎙 다시 녹음하기"; btn2.classList.remove("red"); btn2.classList.add("pink");
  }
}

// ============ 듣기 ============
// 목록에서 고르지 않고, 쉬운 듣기/미니 잉글리시 중에서 매번 랜덤으로 하나를 골라 바로 시작
async function renderListening(el) {
  el.innerHTML = `
    <div class="section-title">오늘의 듣기 연습 <span class="tag lime">랜덤</span></div>
    <div id="listenBody"></div>
    <div class="section-title" style="margin-top:24px;">선생님이 등록한 듣기</div>
    <div id="lsList" class="muted">불러오는 중...</div>`;
  startRandomListening(document.getElementById("listenBody"));
  const snap = await get(ref(db, "listeningSets"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const lsList = document.getElementById("lsList");
  if (list.length === 0) { lsList.innerHTML = `<div class="muted">아직 등록된 듣기 세트가 없어요.</div>`; return; }
  lsList.innerHTML = list.map(s => `
    <div class="list-item" data-ls="${s.id}">
      <div class="li-icon">🎧</div>
      <div class="li-body"><div class="li-title">${s.title}</div><div class="li-sub">${(s.items||[]).length}문항</div></div>
    </div>`).join("");
  lsList.querySelectorAll("[data-ls]").forEach(item => {
    item.onclick = () => { listeningPracticeState = { index:0, choice:null, wrongCount:0 }; renderListeningPractice(document.getElementById("listenBody"), list.find(s => s.id === item.dataset.ls)); };
  });
}
function startRandomListening(el) {
  const pool = [
    ...EASY_LISTENING.map(d => ({ type: "easy", data: d })),
    ...MINI_ENGLISH.map(d => ({ type: "mini", data: d })),
  ];
  const pick = pool[Math.floor(Math.random()*pool.length)];
  if (pick.type === "easy") renderEasyListeningPractice(el, pick.data);
  else renderMiniEnglishPractice(el, pick.data);
}

function renderMiniEnglishPractice(el, ep) {
  let wrongCount = 0;
  el.innerHTML = `
    <button class="btn outline small" id="meShuffle" style="margin-bottom:12px;">🔀 다른 듣기</button>
    <div class="display" style="font-size:16px; margin-bottom:2px;">${ep.title}</div>
    <div class="muted" style="margin-bottom:12px;">${ep.topic}</div>
    <button class="btn outline small" id="mePlayAll" style="margin-bottom:12px;">🔊 전체 듣기</button>
    ${ep.lines.map(l => `
      <div class="card" style="margin-bottom:8px;">
        <div style="font-weight:700; color:var(--c-periwinkle-dark); font-size:12px; margin-bottom:2px;">${l.spk}</div>
        <div style="font-weight:600;">${l.en} <button class="btn outline small" data-speak="${l.en.replace(/"/g,'&quot;')}" style="margin-left:4px;">🔊</button></div>
      </div>`).join("")}
    <div class="section-title" style="margin-top:16px;">오늘의 표현</div>
    ${ep.vocab.map(v => `
      <div class="list-item">
        <div class="li-icon">📌</div>
        <div class="li-body"><div class="li-title">${v.word} <span class="muted">${v.meaning}</span></div><div class="li-sub">${v.example}</div></div>
      </div>`).join("")}
    <div class="section-title" style="margin-top:16px;">${ep.q.prompt}</div>
    <div id="meQOpts"></div>
    <div id="meQFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>
  `;
  document.getElementById("meShuffle").onclick = () => startRandomListening(el);
  document.getElementById("mePlayAll").onclick = () => {
    let i = 0;
    const next = () => {
      if (i >= ep.lines.length) return;
      const u = new SpeechSynthesisUtterance(ep.lines[i].en);
      u.lang = "en-US"; u.rate = 0.9;
      u.onend = () => { i++; setTimeout(next, 400); };
      speechSynthesis.speak(u);
    };
    speechSynthesis.cancel(); next();
  };
  el.querySelectorAll("[data-speak]").forEach(b => b.onclick = () => speak(b.dataset.speak, "en-US"));
  const optsEl = document.getElementById("meQOpts");
  ep.q.choices.forEach((c, i) => {
    const btn = document.createElement("button");
    btn.className = "btn outline"; btn.style.cssText = "display:block; width:100%; margin-bottom:8px; text-align:left;";
    btn.textContent = c;
    btn.onclick = async () => {
      const ok = i === ep.q.answerIndex;
      if (ok) {
        document.getElementById("meQFb").textContent = "정답! 🎉";
        document.getElementById("meQFb").style.color = "var(--c-lime-dark)";
        optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
        progress.listeningCompleted[ep.id] = true;
        await saveProgress();
        await awardXP(Math.max(1, 5 - wrongCount));
      } else {
        document.getElementById("meQFb").textContent = "아쉬워요, 다시 들어보고 골라보세요.";
        document.getElementById("meQFb").style.color = "var(--c-red)";
        btn.disabled = true;
        wrongCount++;
      }
    };
    optsEl.appendChild(btn);
  });
}

let easyDictState = { index: 0, wrongCount: 0 };
function renderEasyListeningPractice(el, dialogue) {
  easyDictState = { index: 0, wrongCount: 0 };
  renderEasyDictationLine(el, dialogue);
}
function normalizeForCompare(s) {
  return s.toLowerCase().replace(/[.,!?"']/g, "").replace(/\s+/g, " ").trim();
}
function renderEasyDictationLine(el, dialogue) {
  const i = easyDictState.index;
  if (i >= dialogue.lines.length) {
    el.innerHTML = `
      <button class="btn outline small" id="elShuffle" style="margin-bottom:12px;">🔀 다른 듣기</button>
      <div class="section-title">${dialogue.q.prompt}</div>
      <div id="elQOpts"></div>
      <div id="elQFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>
    `;
    document.getElementById("elShuffle").onclick = () => startRandomListening(el);
    const optsEl = document.getElementById("elQOpts");
    dialogue.q.choices.forEach((c, ci) => {
      const btn = document.createElement("button");
      btn.className = "btn outline"; btn.style.cssText = "display:block; width:100%; margin-bottom:8px; text-align:left;";
      btn.textContent = c;
      btn.onclick = async () => {
        const ok = ci === dialogue.q.answerIndex;
        if (ok) {
          document.getElementById("elQFb").textContent = "정답! 🎉";
          document.getElementById("elQFb").style.color = "var(--c-lime-dark)";
          optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
          progress.listeningCompleted[dialogue.id] = true;
          await saveProgress();
          await awardXP(Math.max(1, 5 - easyDictState.wrongCount));
        } else {
          document.getElementById("elQFb").textContent = "아쉬워요, 다시 들어보고 골라보세요.";
          document.getElementById("elQFb").style.color = "var(--c-red)";
          btn.disabled = true;
          easyDictState.wrongCount++;
        }
      };
      optsEl.appendChild(btn);
    });
    return;
  }
  const l = dialogue.lines[i];
  el.innerHTML = `
    <button class="btn outline small" id="elShuffle" style="margin-bottom:12px;">🔀 다른 듣기</button>
    <div class="display" style="font-size:16px; margin-bottom:4px;">${dialogue.title}</div>
    <div class="muted" style="margin-bottom:14px;">${i+1} / ${dialogue.lines.length} · 받아쓰기</div>
    <div class="card text-center" style="margin-bottom:14px;">
      <div style="font-weight:700; color:var(--c-periwinkle-dark); font-size:12px; margin-bottom:8px;">${l.spk}</div>
      <button class="btn outline" id="elPlay">🔊 듣기</button>
    </div>
    <div class="field"><input type="text" id="elDictInput" placeholder="들은 문장을 그대로 입력하세요" autofocus></div>
    <div id="elDictFb" style="margin-bottom:10px; font-weight:700;"></div>
    <button class="btn" id="elDictCheck">확인</button>
  `;
  document.getElementById("elShuffle").onclick = () => startRandomListening(el);
  document.getElementById("elPlay").onclick = () => speak(l.en, "en-US");
  const check = () => {
    const input = document.getElementById("elDictInput").value;
    const ok = normalizeForCompare(input) === normalizeForCompare(l.en);
    const fb = document.getElementById("elDictFb");
    if (ok) {
      fb.style.color = "var(--c-lime-dark)"; fb.textContent = "정답이에요! 🎉";
      setTimeout(() => { easyDictState.index++; renderEasyDictationLine(el, dialogue); }, 700);
    } else {
      fb.style.color = "var(--c-red)"; fb.textContent = "다시 들어보고 정확히 입력해보세요.";
      easyDictState.wrongCount++;
      document.getElementById("elDictInput").value = "";
      document.getElementById("elDictInput").focus();
    }
  };
  document.getElementById("elDictCheck").onclick = check;
  document.getElementById("elDictInput").onkeydown = (e) => { if (e.key === "Enter") check(); };
}

let listeningPracticeState = { index: 0, choice: null, wrongCount: 0 };
function renderListeningPractice(el, set) {
  const items = set.items || [];
  if (listeningPracticeState.index >= items.length) {
    el.innerHTML = `<div class="text-center"><div style="font-size:40px;">🎉</div><div class="display" style="margin:12px 0;">듣기 완료!</div>
      <button class="btn" id="lsCompleteBtn">완료 저장</button></div>`;
    document.getElementById("lsCompleteBtn").onclick = async () => {
      progress.listeningCompleted[set.id] = true;
      await saveProgress();
      await awardXP(Math.max(3, 15 - listeningPracticeState.wrongCount));
      renderTab("listening");
    };
    return;
  }
  const item = items[listeningPracticeState.index];
  el.innerHTML = `
    <div class="muted text-center">${listeningPracticeState.index+1} / ${items.length}</div>
    <button class="btn outline" id="lsPlay" style="margin:12px 0;">🔊 다시 듣기</button>
    <div id="lsAnswerArea"></div>
    <div id="lsFeedback" style="margin:10px 0; font-weight:700;"></div>
    <button class="btn" id="lsSubmit">제출</button>
  `;
  document.getElementById("lsPlay").onclick = () => speak(item.sentenceText, "en-US");
  const area = document.getElementById("lsAnswerArea");
  if (item.mode === "choice") {
    area.innerHTML = (item.choices||[]).map(c => `<button class="btn outline small" data-choice="${c}" style="display:block; width:100%; margin-bottom:8px;">${c}</button>`).join("");
    area.querySelectorAll("[data-choice]").forEach(b => b.onclick = () => {
      area.querySelectorAll("[data-choice]").forEach(x=>x.classList.remove("lime"));
      b.classList.add("lime");
      listeningPracticeState.choice = b.dataset.choice;
    });
  } else {
    area.innerHTML = `<div class="field"><input type="text" id="lsInput" placeholder="${item.mode==='fillBlank' ? item.blankSentence : '들은 문장을 입력하세요'}"></div>`;
  }
  document.getElementById("lsSubmit").onclick = () => {
    let correct;
    if (item.mode === "choice") correct = listeningPracticeState.choice === item.answer;
    else correct = (document.getElementById("lsInput").value.trim().toLowerCase() === item.answer.trim().toLowerCase());
    const fb = document.getElementById("lsFeedback");
    if (correct) {
      fb.textContent = "정답! ✅"; fb.style.color = "var(--c-lime-dark)";
      setTimeout(() => { listeningPracticeState.index++; listeningPracticeState.choice=null; renderListeningPractice(el, set); }, 700);
    } else {
      fb.textContent = "틀렸어요, 다시 들어보세요 ❌"; fb.style.color = "var(--c-red)";
      listeningPracticeState.wrongCount++;
    }
  };
}

// ============ 독해 해석 (수능독해 은행 + 선생님 등록 지문) ============
let readingBankCurrent = null;
async function renderReading(el) {
  if (!readingBankCurrent) readingBankCurrent = READING_BANK[Math.floor(Math.random()*READING_BANK.length)];
  const p = readingBankCurrent;
  const done = !!progress.readingCompleted?.[p.id];
  el.innerHTML = `
    <div style="position:relative;">
      <span class="tag ${p.difficulty==='상'?'':'gray'}" style="position:absolute; top:0; right:0;">${p.difficulty}</span>
      <div class="section-title" style="padding-right:50px;">오늘의 독해연습</div>
    </div>
    <div class="muted" style="margin-bottom:10px;">${p.source}</div>
    <div id="rbModesHost"></div>
    <button class="btn outline small" id="rbAnother" style="margin-top:10px;">🔀 다른 지문으로</button>
    <div class="section-title" style="margin-top:24px;">내신대비</div>
    <div id="npList" class="muted">불러오는 중...</div>
    <div class="section-title" style="margin-top:24px;">선생님이 등록한 지문 (독해 해석 연습)</div>
    <div id="rdList" class="muted">불러오는 중...</div>
  `;
  startReadingFlow(document.getElementById("rbModesHost"), p, async () => {
    if (!progress.readingCompleted[p.id]) {
      progress.readingCompleted[p.id] = true;
      await saveProgress();
      await awardXP(15);
      toast("독해 3문제 완료! XP 받았어요 ⭐");
    }
  });
  document.getElementById("rbAnother").onclick = () => {
    let next = READING_BANK[Math.floor(Math.random()*READING_BANK.length)];
    if (READING_BANK.length > 1) while (next.id === p.id) next = READING_BANK[Math.floor(Math.random()*READING_BANK.length)];
    readingBankCurrent = next;
    renderReading(el);
  };

  const npSnap = await get(ref(db, "examPrepPassages"));
  const npList = [];
  if (npSnap.exists()) npSnap.forEach(c => {
    const v = c.val();
    const visible = (v.targetUids||[]).includes("all") || (v.targetUids||[]).includes(currentUser.uid);
    if (visible) npList.push({ id: c.key, ...v });
  });
  const npListEl = document.getElementById("npList");
  if (npList.length === 0) {
    npListEl.innerHTML = `<div class="muted">아직 볼 수 있는 내신대비 자료가 없어요.</div>`;
  } else {
    npListEl.innerHTML = npList.map(p2 => `
      <div class="list-item" data-np="${p2.id}"><div class="li-icon">📘</div><div class="li-body"><div class="li-title">${p2.title}</div><div class="li-sub">${p2.unitTitle||""}</div></div></div>
    `).join("");
    npListEl.querySelectorAll("[data-np]").forEach(item => {
      item.onclick = () => renderExamPrepViewer(el, npList.find(p2 => p2.id === item.dataset.np));
    });
  }

  const snap = await get(ref(db, "passages"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const rdList = document.getElementById("rdList");
  if (list.length === 0) { rdList.innerHTML = `<div class="muted">아직 등록된 지문이 없어요.</div>`; return; }
  rdList.innerHTML = list.map(p2 => `
    <div class="list-item" data-p="${p2.id}"><div class="li-icon">📖</div><div class="li-body"><div class="li-title">${p2.title}</div></div></div>
  `).join("");
  rdList.querySelectorAll("[data-p]").forEach(item => { item.onclick = () => { readingState = {index:0}; renderReadingPractice(el, list.find(p2=>p2.id===item.dataset.p)); }; });
}

// 지문은 항상 위에 고정해서 보여주고, 아래 문제만 유형을 랜덤으로 바꿔가며 3문제를 반드시 풀도록 진행
let readingFlowState = null;
function startReadingFlow(el, passage, onComplete) {
  readingFlowState = { passage, round: 0, total: 3, pool: [], currentMode: null, completedFired: false };
  renderReadingFlowRound(el, onComplete);
}
function nextReadingMode(st) {
  const ex = st.passage.exercises || {};
  if (st.pool.length === 0) {
    let pool = ["sentPick", "wordOrder"];
    if (ex.blank) pool.push("blank");
    if (ex.order) pool.push("order");
    if (ex.contentMatch) pool.push("contentMatch");
    if (ex.meaning4) pool.push("meaning4");
    st.pool = shuffleArr(pool.slice());
  }
  return st.pool.pop();
}
function renderReadingFlowRound(el, onComplete) {
  const st = readingFlowState;
  const passage = st.passage;
  const fullText = passage.sentences.map(s=>s.en).join(" ");
  const passageCard = `<div class="card" style="margin-bottom:14px; max-height:200px; overflow-y:auto; line-height:1.7; font-size:13.5px;">${fullText}</div>`;
  if (st.round >= st.total) {
    el.innerHTML = `
      ${passageCard}
      <div class="text-center" style="padding:20px 0;">
        <div style="font-size:32px;">🎉</div>
        <div class="display" style="margin:10px 0;">오늘의 독해 문제 3개 완료!</div>
      </div>`;
    if (onComplete && !st.completedFired) { st.completedFired = true; onComplete(); }
    return;
  }
  const mode = st.currentMode || (st.currentMode = nextReadingMode(st));
  el.innerHTML = `
    ${passageCard}
    <div class="muted" style="margin-bottom:8px; font-size:12px;">문제 ${st.round+1} / ${st.total}</div>
    <div id="rbFlowBody"></div>
  `;
  const body = document.getElementById("rbFlowBody");
  // 맞아야만 다음 문제로. 틀리면 정답을 알려주지 않고 같은 유형으로 다시 낸다.
  const advance = (correct) => {
    if (!correct) { setTimeout(() => renderReadingFlowQuestion(body, passage, mode, advance), 900); return; }
    st.round++; st.currentMode = null;
    setTimeout(() => renderReadingFlowRound(el, onComplete), 900);
  };
  renderReadingFlowQuestion(body, passage, mode, advance);
}
function renderReadingFlowQuestion(body, passage, mode, advance) {
  const ex = passage.exercises || {};
  if (mode === "sentPick") {
    const i = Math.floor(Math.random()*passage.sentences.length);
    const s = passage.sentences[i];
    const others = shuffleArr(passage.sentences.filter((_,idx)=>idx!==i).map(x=>x.kr));
    const options = shuffleArr([s.kr, ...others.slice(0,3)]);
    body.innerHTML = `
      <div class="card" style="margin-bottom:10px; font-weight:600;">${s.en}</div>
      <div id="rbOpts"></div><div id="rbFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const optsEl = document.getElementById("rbOpts");
    options.forEach(o => {
      const b = document.createElement("button");
      b.className = "btn outline"; b.style.cssText = "display:block; width:100%; margin-bottom:8px; text-align:left; font-size:13px; white-space:normal; height:auto; padding:10px 14px;";
      b.textContent = o;
      b.onclick = () => {
        const ok = o === s.kr;
        if (ok) {
          document.getElementById("rbFb").textContent = "정답! 🎉"; document.getElementById("rbFb").style.color = "var(--c-lime-dark)";
          optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
        } else {
          document.getElementById("rbFb").textContent = "아쉬워요, 다시 읽어보세요."; document.getElementById("rbFb").style.color = "var(--c-red)";
          b.disabled = true;
        }
        advance(ok);
      };
      optsEl.appendChild(b);
    });
  } else if (mode === "meaning4") {
    const d = ex.meaning4;
    const sentEn = passage.sentences[d.sentenceIndex]?.en;
    body.innerHTML = `
      ${sentEn ? `<div class="card" style="margin-bottom:14px; font-weight:600;">${sentEn}</div>` : `<div class="muted" style="margin-bottom:10px;">가장 적절한 해석을 고르세요.</div>`}
      <div id="rbOptsM"></div><div id="rbFbM" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const optsEl = document.getElementById("rbOptsM");
    d.options.forEach(o => {
      const btn = document.createElement("button");
      btn.className = "btn outline"; btn.style.cssText = "display:block; width:100%; margin-bottom:8px; font-size:13px; text-align:left;";
      btn.textContent = o;
      btn.onclick = () => {
        const ok = o === d.answer;
        if (ok) { document.getElementById("rbFbM").textContent = "정답! 🎉"; document.getElementById("rbFbM").style.color = "var(--c-lime-dark)"; optsEl.querySelectorAll("button").forEach(x=>x.disabled=true); }
        else { document.getElementById("rbFbM").textContent = "아쉬워요, 다시 읽어보세요."; document.getElementById("rbFbM").style.color = "var(--c-red)"; btn.disabled = true; }
        advance(ok);
      };
      optsEl.appendChild(btn);
    });
  } else if (mode === "wordOrder") {
    const candidates = passage.sentences.filter(s => { const n = s.en.trim().split(/\s+/).length; return n >= 3 && n <= 14; });
    const pool = candidates.length ? candidates : passage.sentences;
    const s = pool[Math.floor(Math.random()*pool.length)];
    const words = s.en.trim().split(/\s+/);
    let order = shuffleArr(words.map((_,idx)=>idx));
    if (order.every((v,idx)=>v===idx) && order.length > 1) { [order[0], order[1]] = [order[1], order[0]]; }
    let placedIdx = [];
    function drawWords() {
      body.innerHTML = `
        <div class="card" style="margin:10px 0; font-weight:600;">${s.kr}</div>
        <div id="woPlaced" style="min-height:44px; border:2px dashed var(--c-border); border-radius:var(--radius-md); padding:8px; margin-bottom:14px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;"></div>
        <div id="woPool" style="display:flex; flex-wrap:wrap; gap:6px;"></div>
        <div id="woFb" style="margin-top:12px; font-weight:700; text-align:center;"></div>
      `;
      const placedEl = document.getElementById("woPlaced");
      placedEl.innerHTML = placedIdx.length
        ? placedIdx.map(idx => `<span class="tag lime">${words[idx]}</span>`).join("")
        : '<span class="muted" style="font-size:12px;">아래 단어를 순서대로 탭하세요</span>';
      document.getElementById("woPool").innerHTML = order.filter(idx=>!placedIdx.includes(idx)).map(idx => `<button class="btn outline small" data-idx="${idx}">${words[idx]}</button>`).join("");
      document.getElementById("woPool").querySelectorAll("[data-idx]").forEach(b => b.onclick = () => {
        placedIdx.push(Number(b.dataset.idx));
        if (placedIdx.length === words.length) {
          const correct = placedIdx.every((idx,pos) => idx === pos);
          drawWords();
          if (correct) { document.getElementById("woFb").textContent = "정답이에요! 🎉"; document.getElementById("woFb").style.color = "var(--c-lime-dark)"; }
          else { document.getElementById("woFb").textContent = "아쉬워요, 순서를 다시 맞춰보세요."; document.getElementById("woFb").style.color = "var(--c-red)"; }
          advance(correct);
        } else drawWords();
      });
    }
    drawWords();
  } else if (mode === "blank") {
    const b = ex.blank;
    body.innerHTML = `
      <div class="card" style="margin-bottom:14px; line-height:1.7;">${b.blanked}</div>
      <div id="rbOpts"></div><div id="rbFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const optsEl = document.getElementById("rbOpts");
    b.choices.forEach(c => {
      const btn = document.createElement("button");
      btn.className = "btn outline"; btn.style.cssText = "display:block; width:100%; margin-bottom:8px;";
      btn.textContent = c;
      btn.onclick = () => {
        const ok = c === b.answer;
        if (ok) { document.getElementById("rbFb").textContent = "정답! 🎉"; document.getElementById("rbFb").style.color = "var(--c-lime-dark)"; optsEl.querySelectorAll("button").forEach(x=>x.disabled=true); }
        else { document.getElementById("rbFb").textContent = "아쉬워요! 다시 골라보세요."; document.getElementById("rbFb").style.color = "var(--c-red)"; btn.disabled = true; }
        advance(ok);
      };
      optsEl.appendChild(btn);
    });
  } else if (mode === "contentMatch") {
    const d = ex.contentMatch;
    body.innerHTML = `
      <div class="muted" style="margin-bottom:10px;">다음 중 본문 내용과 일치하는 것을 고르세요.</div>
      <div id="rbOpts2"></div><div id="rbFb2" style="margin-top:10px; font-weight:700; text-align:center;"></div>`;
    const optsEl = document.getElementById("rbOpts2");
    d.options.forEach(o => {
      const btn = document.createElement("button");
      btn.className = "btn outline"; btn.style.cssText = "display:block; width:100%; margin-bottom:8px; font-size:13px; text-align:left;";
      btn.textContent = o;
      btn.onclick = () => {
        const ok = o === d.answer;
        if (ok) { document.getElementById("rbFb2").textContent = "정답! 🎉"; document.getElementById("rbFb2").style.color = "var(--c-lime-dark)"; optsEl.querySelectorAll("button").forEach(x=>x.disabled=true); btn.classList.add("lime"); }
        else { document.getElementById("rbFb2").textContent = "아쉬워요, 다시 읽어보세요."; document.getElementById("rbFb2").style.color = "var(--c-red)"; btn.disabled = true; }
        advance(ok);
      };
      optsEl.appendChild(btn);
    });
  } else if (mode === "order") {
    const sentences = passage.sentences;
    const order = passage.exercises.order;
    let current = order.shuffledOrder.slice();
    let placed = [];
    function draw() {
      body.innerHTML = `
        <div class="muted" style="margin-bottom:10px;">문장을 탭해서 올바른 순서대로 배치하세요.</div>
        <div id="rbPlaced" style="min-height:40px; margin-bottom:14px; display:flex; flex-direction:column; gap:8px;"></div>
        <div id="rbPool" style="display:flex; flex-direction:column; gap:8px;"></div>
        <div id="rbOrderFb" style="margin-top:12px; font-weight:700; text-align:center;"></div>
      `;
      document.getElementById("rbPlaced").innerHTML = placed.map((si,i) => `<div class="card" style="padding:10px 14px; font-size:13px;">${i+1}. ${sentences[si].en}</div>`).join("");
      document.getElementById("rbPool").innerHTML = current.filter(si=>!placed.includes(si)).map(si => `<button class="btn outline small" data-si="${si}" style="text-align:left; white-space:normal; height:auto; padding:10px 14px;">${sentences[si].en}</button>`).join("");
      document.getElementById("rbPool").querySelectorAll("[data-si]").forEach(b => b.onclick = () => {
        placed.push(Number(b.dataset.si));
        if (placed.length === sentences.length) {
          const correct = JSON.stringify(placed) === JSON.stringify(order.correctOrder);
          draw();
          if (correct) { document.getElementById("rbOrderFb").textContent = "정답이에요! 순서가 완벽해요 🎉"; document.getElementById("rbOrderFb").style.color = "var(--c-lime-dark)"; }
          else { document.getElementById("rbOrderFb").textContent = "순서가 조금 달라요. 다시 배치해보세요."; document.getElementById("rbOrderFb").style.color = "var(--c-red)"; }
          advance(correct);
        } else draw();
      });
    }
    draw();
  }
}

// ============ 내신대비 지문 뷰어 (6가지 보기 모드 + 단어 시험) ============
const NP_MODES = [
  { id: "en", label: "영어만" },
  { id: "chunk", label: "끊어읽기·직독직해" },
  { id: "natural", label: "영어+의역" },
  { id: "memEn", label: "영어 암기" },
  { id: "memKr", label: "한글 암기" },
  { id: "interp", label: "해석 연습" },
  { id: "vocab", label: "단어장" },
];
let npState = { mode: "en" };
function renderExamPrepViewer(el, passage) {
  npState = { mode: "en", quiz: null };
  el.innerHTML = `
    <button class="btn outline small" id="npBack" style="margin-bottom:14px;">← 목록으로</button>
    <div class="display" style="font-size:18px; margin-bottom:4px;">${passage.title}</div>
    <div class="muted" style="margin-bottom:14px;">${passage.unitTitle||""}</div>
    <div id="npTabbar" style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:16px;"></div>
    <div id="npContent"></div>
  `;
  document.getElementById("npBack").onclick = () => renderReading(el);
  const draw = () => renderNpTabs(el, passage) && renderNpContent(el, passage);
  draw();
}
function renderNpTabs(el, passage) {
  const tb = document.getElementById("npTabbar");
  tb.innerHTML = NP_MODES.map(m => `<button class="btn ${npState.mode===m.id?'':'outline'} small" data-npmode="${m.id}">${m.label}</button>`).join("");
  tb.querySelectorAll("[data-npmode]").forEach(b => b.onclick = () => { npState.mode = b.dataset.npmode; npState.quiz = null; renderNpTabs(el, passage); renderNpContent(el, passage); });
  return true;
}
function npEsc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function renderNpContent(el, passage) {
  const content = document.getElementById("npContent");
  const mode = npState.mode;
  if (mode === "en") {
    content.innerHTML = `
      <button class="btn outline small" id="npPlayAll" style="margin-bottom:14px;">🔊 전체 듣기</button>
      ${passage.sentences.map(s => `
        <div class="card" style="margin-bottom:10px;">
          ${s.speaker ? `<div class="tag lime" style="margin-bottom:4px;">${s.speaker}</div>` : ""}
          <div style="font-size:15px;">${npEsc(s.en)} <span data-npspeak="${encodeURIComponent(s.en)}" style="cursor:pointer;">🔊</span></div>
        </div>`).join("")}
    `;
    document.getElementById("npPlayAll").onclick = () => {
      let i = 0;
      const next = () => { if (i >= passage.sentences.length) return; const u = new SpeechSynthesisUtterance(passage.sentences[i].en); u.lang="en-US"; u.rate=0.92; u.onend=()=>{i++; setTimeout(next,300);}; speechSynthesis.speak(u); };
      speechSynthesis.cancel(); next();
    };
    content.querySelectorAll("[data-npspeak]").forEach(b => b.onclick = () => speak(decodeURIComponent(b.dataset.npspeak), "en-US"));
  } else if (mode === "chunk") {
    content.innerHTML = passage.sentences.map(s => `
      <div class="card" style="margin-bottom:10px;">
        ${s.speaker ? `<div class="tag lime" style="margin-bottom:4px;">${s.speaker}</div>` : ""}
        <div style="display:flex; flex-wrap:wrap; gap:4px 10px;">
          ${s.chunks.map((c,i) => `<span style="display:inline-flex; flex-direction:column;"><span style="font-weight:600; font-size:14px;">${npEsc(c.en)}</span><span class="muted" style="font-size:11.5px;">${npEsc(c.kr)}</span></span>${i<s.chunks.length-1?'<span class="muted">/</span>':''}`).join("")}
        </div>
      </div>`).join("");
  } else if (mode === "natural") {
    content.innerHTML = passage.sentences.map(s => `
      <div class="card" style="margin-bottom:10px;">
        ${s.speaker ? `<div class="tag lime" style="margin-bottom:4px;">${s.speaker}</div>` : ""}
        <div style="font-size:15px; margin-bottom:4px;">${npEsc(s.en)}</div>
        <div class="muted">${npEsc(s.natural)}</div>
      </div>`).join("");
  } else if (mode === "memEn" || mode === "memKr" ) {
    content.innerHTML = `<div class="muted" style="margin-bottom:10px;">문장을 탭해서 가리고, 다시 탭해서 확인하세요.</div>` +
      passage.sentences.map((s,i) => `<div class="list-item" data-nprv="${i}" data-rv="false" style="cursor:pointer;"><div class="li-body"><span class="muted">탭해서 보기 👆</span></div></div>`).join("");
    content.querySelectorAll("[data-nprv]").forEach(item => {
      item.onclick = () => {
        const s = passage.sentences[item.dataset.nprv];
        const rv = item.dataset.rv === "true";
        item.dataset.rv = (!rv).toString();
        const text = mode === "memEn" ? `${s.speaker?`<b>${s.speaker}:</b> `:""}${npEsc(s.en)}` : npEsc(s.natural);
        item.querySelector(".li-body").innerHTML = !rv ? text : `<span class="muted">탭해서 보기 👆</span>`;
      };
    });
  } else if (mode === "interp") {
    content.innerHTML = passage.sentences.map((s,i) => `
      <div class="card" style="margin-bottom:10px;">
        ${s.speaker ? `<div class="tag lime" style="margin-bottom:4px;">${s.speaker}</div>` : ""}
        <div style="font-size:15px; margin-bottom:6px;">${npEsc(s.en)}</div>
        <div class="list-item" data-npi="${i}" data-rv="false" style="cursor:pointer; margin:0;"><div class="li-body"><span class="muted">해석 확인하기 👆</span></div></div>
      </div>`).join("");
    content.querySelectorAll("[data-npi]").forEach(item => {
      item.onclick = () => {
        const s = passage.sentences[item.dataset.npi];
        const rv = item.dataset.rv === "true";
        item.dataset.rv = (!rv).toString();
        item.querySelector(".li-body").innerHTML = !rv ? npEsc(s.natural) : `<span class="muted">해석 확인하기 👆</span>`;
      };
    });
  } else if (mode === "vocab") {
    renderNpVocab(el, passage);
  }
}
function renderNpVocab(el, passage) {
  const content = document.getElementById("npContent");
  content.innerHTML = `
    <button class="btn small" id="npQuizBtn" style="margin-bottom:14px;">📝 단어 시험보기</button>
    ${passage.vocab.map(v => `
      <div class="list-item"><div class="li-body"><div class="li-title">${npEsc(v.word)} <span class="muted">${npEsc(v.meaning)}</span></div></div><span data-npspeak="${encodeURIComponent(v.word)}" style="cursor:pointer;">🔊</span></div>
    `).join("")}
  `;
  document.getElementById("npQuizBtn").onclick = () => startNpQuiz(el, passage);
  content.querySelectorAll("[data-npspeak]").forEach(b => b.onclick = () => speak(decodeURIComponent(b.dataset.npspeak), "en-US"));
}
function startNpQuiz(el, passage) {
  npState.quiz = { words: shuffleArr(passage.vocab.slice()), idx: 0, correct: 0, wrong: [] };
  renderNpQuizQ(el, passage);
}
function renderNpQuizQ(el, passage) {
  const content = document.getElementById("npContent");
  const q = npState.quiz;
  if (q.idx >= q.words.length) {
    content.innerHTML = `
      <div class="text-center">
        <div class="display" style="font-size:22px; margin-bottom:10px;">${q.correct} / ${q.words.length}</div>
        ${q.wrong.length ? q.wrong.map(w=>`<div class="list-item"><div class="li-body"><b>${npEsc(w.word)}</b> <span class="muted">${npEsc(w.meaning)}</span></div></div>`).join("") : '<div class="muted">틀린 단어 없음, 완벽해요! 🎉</div>'}
        <div style="display:flex; gap:8px; margin-top:14px;">
          <button class="btn outline small" id="npQuizBack" style="flex:1;">단어장으로</button>
          <button class="btn small" id="npQuizRetry" style="flex:1;">다시 풀기</button>
        </div>
      </div>`;
    document.getElementById("npQuizBack").onclick = () => renderNpVocab(el, passage);
    document.getElementById("npQuizRetry").onclick = () => startNpQuiz(el, passage);
    return;
  }
  const item = q.words[q.idx];
  content.innerHTML = `
    <div class="text-center muted">${q.idx+1} / ${q.words.length}</div>
    <div class="display text-center" style="font-size:26px; margin:14px 0;">${npEsc(item.word)}</div>
    <div class="field"><input type="text" id="npQzInput" placeholder="한글 뜻을 입력하세요"></div>
    <div id="npQzFb" style="text-align:center; font-weight:700; min-height:18px; margin-bottom:8px;"></div>
    <button class="btn" id="npQzSubmit" style="width:100%;">확인</button>
  `;
  const submit = () => {
    const val = document.getElementById("npQzInput").value;
    const norm = s => s.replace(/\s+/g,'').replace(/[.,!?~]/g,'');
    const parts = item.meaning.split(',').map(p=>norm(p)).filter(Boolean);
    const userNorm = norm(val);
    const ok = userNorm && parts.some(p => p.includes(userNorm) || userNorm.includes(p));
    const fb = document.getElementById("npQzFb");
    if (ok) { q.correct++; fb.textContent = "정답! 🎉"; fb.style.color = "var(--c-lime-dark)"; }
    else { q.wrong.push(item); fb.textContent = `아쉬워요! 정답: ${item.meaning}`; fb.style.color = "var(--c-red)"; }
    document.getElementById("npQzSubmit").disabled = true;
    setTimeout(() => { q.idx++; renderNpQuizQ(el, passage); }, 900);
  };
  document.getElementById("npQzSubmit").onclick = submit;
  document.getElementById("npQzInput").focus();
  document.getElementById("npQzInput").onkeydown = (e) => { if (e.key==="Enter") submit(); };
}

function renderOrderGame(body, passage) {
  const sentences = passage.sentences;
  const order = passage.exercises.order;
  let current = order.shuffledOrder.slice();
  let placed = [];
  function draw() {
    body.innerHTML = `
      <div class="muted" style="margin-bottom:10px;">문장을 탭해서 올바른 순서대로 배치하세요.</div>
      <div id="rbPlaced" style="min-height:40px; margin-bottom:14px; display:flex; flex-direction:column; gap:8px;"></div>
      <div id="rbPool" style="display:flex; flex-direction:column; gap:8px;"></div>
      <div id="rbOrderFb" style="margin-top:12px; font-weight:700; text-align:center;"></div>
    `;
    document.getElementById("rbPlaced").innerHTML = placed.map((si,i) => `<div class="card" style="padding:10px 14px; font-size:13px;">${i+1}. ${sentences[si].en}</div>`).join("");
    document.getElementById("rbPool").innerHTML = current.filter(si=>!placed.includes(si)).map(si => `<button class="btn outline small" data-si="${si}" style="text-align:left; white-space:normal; height:auto; padding:10px 14px;">${sentences[si].en}</button>`).join("");
    document.getElementById("rbPool").querySelectorAll("[data-si]").forEach(b => b.onclick = () => {
      placed.push(Number(b.dataset.si));
      if (placed.length === sentences.length) {
        const correct = JSON.stringify(placed) === JSON.stringify(order.correctOrder);
        draw();
        document.getElementById("rbOrderFb").textContent = correct ? "정답이에요! 순서가 완벽해요 🎉" : "순서가 조금 달라요. 다시 읽어보고 확인해보세요.";
        document.getElementById("rbOrderFb").style.color = correct ? "var(--c-lime-dark)" : "var(--c-red)";
      } else draw();
    });
  }
  draw();
}

function renderTranslateSelf(body, passage) {
  const sentences = passage.sentences;
  let i = 0;
  function draw() {
    if (i >= sentences.length) {
      body.innerHTML = `<div class="text-center"><div style="font-size:32px;">🎉</div><div class="display" style="margin:10px 0;">해석 연습 완료!</div></div>`;
      return;
    }
    const s = sentences[i];
    body.innerHTML = `
      <div class="muted">${i+1} / ${sentences.length}</div>
      <div class="card" style="margin:10px 0; font-weight:600;">${s.en}</div>
      <div class="field"><textarea id="rbTrInput" rows="2" placeholder="한글로 직접 해석해보세요"></textarea></div>
      <button class="btn outline small" id="rbTrReveal" style="margin-bottom:10px;">모범 해석 보기</button>
      <div id="rbTrModel" class="muted" style="margin-bottom:10px; display:none;"></div>
      <button class="btn" id="rbTrNext">다음</button>
    `;
    document.getElementById("rbTrReveal").onclick = () => {
      const m = document.getElementById("rbTrModel");
      m.style.display = "block"; m.textContent = "모범 해석: " + s.kr;
    };
    document.getElementById("rbTrNext").onclick = () => { i++; draw(); };
  }
  draw();
}
let readingState = { index: 0 };
function renderSentPick(body, passage) {
  const sentences = passage.sentences;
  let i = 0;
  function draw() {
    if (i >= sentences.length) {
      body.innerHTML = `<div class="text-center"><div style="font-size:32px;">🎉</div><div class="display" style="margin:10px 0;">해석 고르기 완료!</div></div>`;
      return;
    }
    const s = sentences[i];
    const others = shuffleArr(sentences.filter((_,idx)=>idx!==i).map(x=>x.kr));
    const options = shuffleArr([s.kr, ...others.slice(0,3)]);
    body.innerHTML = `
      <div class="muted">${i+1} / ${sentences.length}</div>
      <div class="card" style="margin:10px 0; font-weight:600;">${s.en}</div>
      <div id="spOpts"></div><div id="spFb" style="margin-top:10px; font-weight:700; text-align:center;"></div>
    `;
    const optsEl = document.getElementById("spOpts");
    options.forEach(o => {
      const b = document.createElement("button");
      b.className = "btn outline";
      b.style.cssText = "display:block; width:100%; margin-bottom:8px; text-align:left; font-size:13px; white-space:normal; height:auto; padding:10px 14px;";
      b.textContent = o;
      b.onclick = () => {
        const ok = o === s.kr;
        document.getElementById("spFb").textContent = ok ? "정답! 🎉" : "아쉬워요, 다시 읽어보세요.";
        document.getElementById("spFb").style.color = ok ? "var(--c-lime-dark)" : "var(--c-red)";
        optsEl.querySelectorAll("button").forEach(x=>x.disabled=true);
        setTimeout(() => { i++; draw(); }, 700);
      };
      optsEl.appendChild(b);
    });
  }
  draw();
}

function renderWordOrderGame(body, passage) {
  const candidates = passage.sentences.filter(s => {
    const n = s.en.trim().split(/\s+/).length;
    return n >= 3 && n <= 14;
  });
  const pool = (candidates.length ? candidates : passage.sentences).slice(0, 8);
  let i = 0;
  function draw() {
    if (i >= pool.length) {
      body.innerHTML = `<div class="text-center"><div style="font-size:32px;">🎉</div><div class="display" style="margin:10px 0;">단어 배열 완료!</div></div>`;
      return;
    }
    const s = pool[i];
    const words = s.en.trim().split(/\s+/);
    let order = shuffleArr(words.map((_,idx)=>idx));
    if (order.every((v,idx)=>v===idx) && order.length > 1) { [order[0], order[1]] = [order[1], order[0]]; }
    let placedIdx = [];
    function drawWords() {
      body.innerHTML = `
        <div class="muted">${i+1} / ${pool.length}</div>
        <div class="card" style="margin:10px 0; font-weight:600;">${s.kr}</div>
        <div id="woPlaced" style="min-height:44px; border:2px dashed var(--c-border); border-radius:var(--radius-md); padding:8px; margin-bottom:14px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;"></div>
        <div id="woPool" style="display:flex; flex-wrap:wrap; gap:6px;"></div>
        <div id="woFb" style="margin-top:12px; font-weight:700; text-align:center;"></div>
      `;
      const placedEl = document.getElementById("woPlaced");
      placedEl.innerHTML = placedIdx.length
        ? placedIdx.map(idx => `<span class="tag lime">${words[idx]}</span>`).join("")
        : '<span class="muted" style="font-size:12px;">아래 단어를 순서대로 탭하세요</span>';
      document.getElementById("woPool").innerHTML = order.filter(idx=>!placedIdx.includes(idx)).map(idx => `<button class="btn outline small" data-idx="${idx}">${words[idx]}</button>`).join("");
      document.getElementById("woPool").querySelectorAll("[data-idx]").forEach(b => b.onclick = () => {
        placedIdx.push(Number(b.dataset.idx));
        if (placedIdx.length === words.length) {
          const correct = placedIdx.every((idx,pos) => idx === pos);
          drawWords();
          document.getElementById("woFb").textContent = correct ? "정답이에요! 🎉" : `아쉬워요! 정답: ${words.join(' ')}`;
          document.getElementById("woFb").style.color = correct ? "var(--c-lime-dark)" : "var(--c-red)";
          setTimeout(() => { i++; draw(); }, 1300);
        } else drawWords();
      });
    }
    drawWords();
  }
  draw();
}

function renderReadingPractice(el, passage) {
  const targets = (passage.sentences||[]).filter(s => s.grammarNote).sort((a,b)=>a.order-b.order);
  if (readingState.index >= targets.length) {
    el.innerHTML = `<div class="text-center"><div style="font-size:40px;">🎉</div><div class="display" style="margin:12px 0;">독해 완료!</div>
      <button class="btn" id="rdCompleteBtn">완료 저장</button></div>`;
    document.getElementById("rdCompleteBtn").onclick = async () => {
      progress.readingCompleted[passage.id] = true;
      await saveProgress(); await awardXP(15);
      renderTab("reading");
    };
    return;
  }
  const s = targets[readingState.index];
  el.innerHTML = `
    <div class="muted">${readingState.index+1} / ${targets.length}</div>
    <div class="card" style="margin:10px 0; font-weight:600;">${s.english}</div>
    <div class="field"><textarea id="rdInput" rows="2" placeholder="한글로 해석을 입력하세요"></textarea></div>
    <div id="rdFeedback" style="margin-bottom:10px; color:var(--c-red); font-size:13px;"></div>
    <button class="btn" id="rdSubmit">제출</button>
  `;
  document.getElementById("rdSubmit").onclick = () => {
    const input = document.getElementById("rdInput").value.trim();
    const targetTokens = new Set(s.korean.split(" "));
    const inputTokens = new Set(input.split(" "));
    let overlap = 0; targetTokens.forEach(t => { if (inputTokens.has(t)) overlap++; });
    const sim = targetTokens.size ? overlap/targetTokens.size : 0;
    if (sim >= 0.6) { readingState.index++; renderReadingPractice(el, passage); }
    else document.getElementById("rdFeedback").textContent = "핵심 의미가 다른 것 같아요. 다시 시도해보세요.";
  };
}

// ============ 지문암기 (선택, 내신기간) ============
async function renderPassage(el) {
  el.innerHTML = `<div class="section-title">지문 암기 <span class="tag gray">선택 · 내신기간</span></div><div id="psList" class="muted">불러오는 중...</div>`;
  const snap = await get(ref(db, "passages"));
  const list = [];
  const forced = currentUser.name === "Pjy";
  if (snap.exists()) snap.forEach(c => {
    const p = { id: c.key, ...c.val() };
    const targets = p.targetUids || ["all"];
    if (forced || targets.includes("all") || targets.includes(currentUser.uid)) list.push(p);
  });
  const psList = document.getElementById("psList");
  if (list.length === 0) { psList.innerHTML = `<div class="muted">아직 등록된 지문이 없어요.</div>`; return; }
  psList.innerHTML = list.map(p => `
    <div class="list-item" data-p="${p.id}"><div class="li-icon">🧠</div><div class="li-body"><div class="li-title">${p.title} ${p.includeInDaily?'<span class="tag lime">일일학습</span>':''}</div></div></div>
  `).join("");
  psList.querySelectorAll("[data-p]").forEach(item => item.onclick = () => renderPassageModes(el, list.find(p=>p.id===item.dataset.p)));
}
function renderPassageModes(el, passage) {
  el.innerHTML = `
    <button class="btn outline small" id="psBack" style="margin-bottom:14px;">← 목록으로</button>
    <div class="display" style="font-size:18px; margin-bottom:14px;">${passage.title}</div>
    <div class="list-item" data-mode="listen"><div class="li-icon">🔊</div><div class="li-body"><div class="li-title">발음 듣기</div></div></div>
    <div class="list-item" data-mode="englishOnly"><div class="li-icon">📄</div><div class="li-body"><div class="li-title">영어만 보기</div></div></div>
    <div class="list-item" data-mode="study"><div class="li-icon">📚</div><div class="li-body"><div class="li-title">영어+해석+문법분석</div></div></div>
    <div class="list-item" data-mode="hideKr"><div class="li-icon">🙈</div><div class="li-body"><div class="li-title">해석 연습 (한글 가리기)</div></div></div>
    <div class="list-item" data-mode="hideEn"><div class="li-icon">🙈</div><div class="li-body"><div class="li-title">영어 암기 연습 (영어 가리기)</div></div></div>
    <div class="list-item" data-mode="complete"><div class="li-icon">✅</div><div class="li-body"><div class="li-title">암기 완료 체크</div></div></div>
    <div id="psModeBody"></div>
  `;
  document.getElementById("psBack").onclick = () => { renderPassage(el); };
  el.querySelectorAll("[data-mode]").forEach(item => item.onclick = () => renderPassageMode(document.getElementById("psModeBody"), passage, item.dataset.mode));
}
function renderPassageMode(body, passage, mode) {
  const sentences = (passage.sentences||[]).sort((a,b)=>a.order-b.order);
  if (mode === "listen" || mode === "englishOnly" || mode === "study") {
    body.innerHTML = sentences.map(s => `
      <div class="card">
        <div style="font-weight:600; margin-bottom:4px;">${s.english} ${mode==='listen' ? `<button class="btn outline small" data-speak="${s.english.replace(/"/g,'&quot;')}" style="margin-left:6px;">🔊</button>` : ""}</div>
        ${mode !== "englishOnly" ? `<div class="muted">${s.korean}</div>` : ""}
        ${mode === "study" && s.grammarNote ? `<div style="font-size:12px; color:var(--c-periwinkle-dark); margin-top:6px; padding:8px; background:var(--c-bg); border-radius:8px;">${s.grammarNote}</div>` : ""}
      </div>`).join("");
    body.querySelectorAll("[data-speak]").forEach(b => b.onclick = () => speak(b.dataset.speak, "en-US"));
  } else if (mode === "hideKr" || mode === "hideEn") {
    body.innerHTML = sentences.map((s,i) => `
      <div class="card">
        <div style="font-weight:600; margin-bottom:8px;">${mode==='hideKr' ? s.english : s.korean}</div>
        <div class="reveal-block" data-i="${i}" style="background:var(--c-border); border-radius:8px; padding:10px; text-align:center; cursor:pointer; font-size:13px; color:var(--c-text-soft);">탭해서 확인</div>
      </div>`).join("");
    body.querySelectorAll(".reveal-block").forEach((r, i) => r.onclick = () => {
      r.textContent = mode === "hideKr" ? sentences[i].korean : sentences[i].english;
      r.style.background = "white"; r.style.color = "var(--c-periwinkle-dark)"; r.style.fontWeight = "700";
    });
  } else if (mode === "complete") {
    body.innerHTML = `<button class="btn" id="psCompleteBtn">이 지문 암기 완료로 표시하기</button>`;
    document.getElementById("psCompleteBtn").onclick = async () => {
      progress.passageMemorized[passage.id] = true;
      await saveProgress();
      if (dailyPassagePool.some(p => p.id === passage.id)) await awardXP(15);
      toast("완료 표시했어요!");
    };
  }
}

// ============ 리그 ============
async function renderLeague(el) {
  el.innerHTML = `<div class="text-center muted">불러오는 중...</div>`;
  const snap = await get(ref(db, "users"));
  const rows = [];
  if (snap.exists()) {
    snap.forEach(c => {
      const v = c.val();
      if (v.role === "student" && (v.leagueTier||0) === (currentUser.leagueTier||0)) {
        rows.push({ uid: c.key, name: v.name, xp: v.weeklyXP||0 });
      }
    });
  }
  rows.sort((a,b) => b.xp - a.xp);
  const tiers = ["🥉 브론즈 리그","🥈 실버 리그","🥇 골드 리그","💠 사파이어 리그","💎 다이아몬드 리그"];
  el.innerHTML = `
    <div class="text-center" style="margin-bottom:20px;">
      <div style="font-size:50px;">${["🥉","🥈","🥇","💠","💎"][currentUser.leagueTier||0]}</div>
      <div class="display" style="font-size:20px;">${tiers[currentUser.leagueTier||0]}</div>
      <div class="muted" style="margin-top:6px;">상위권은 승급, 하위권은 강등돼요!</div>
    </div>
    ${rows.length === 0 ? '<div class="muted text-center">아직 랭킹 데이터가 없어요.</div>' : rows.map((r,i) => `
      <div class="list-item" style="${r.uid===currentUser.uid ? 'box-shadow:0 0 0 2px var(--c-periwinkle) inset;' : ''}">
        <div class="li-icon">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</div>
        <div class="li-body"><div class="li-title">${r.name} ${r.uid===currentUser.uid?'<span class="tag">나</span>':''}</div></div>
        <div style="font-weight:700; color:var(--c-text-soft); font-size:13px;">${r.xp} XP</div>
      </div>
    `).join("")}
  `;
}

// ============ 내정보 ============
function renderMyPage(el) {
  el.innerHTML = `
    <div class="text-center card">
      <div class="mascot-wrap" id="mpMascot"></div>
      <div class="display" style="margin-top:10px;">${currentUser.name}</div>
      <div class="muted">${currentUser.email}</div>
    </div>
    <div class="card" style="margin-top:14px; display:flex; justify-content:space-around; text-align:center;">
      <div><div style="font-size:20px;">🔥${currentUser.streak||0}</div><div class="muted" style="font-size:11px;">연속학습</div></div>
      <div><div style="font-size:20px;">⭐${currentUser.xp||0}</div><div class="muted" style="font-size:11px;">XP</div></div>
      <div><div style="font-size:20px;">💎${currentUser.diamonds||0}</div><div class="muted" style="font-size:11px;">다이아</div></div>
    </div>
    <div class="muted text-center" style="margin-top:8px;">다이아 교환·쿠폰 구매는 하단 🛍️ 상점 탭에서 할 수 있어요</div>
    <div class="section-title" style="margin-top:20px;">캐릭터 꾸미기</div>
    <div class="card">
      <div class="muted" style="margin-bottom:8px;">도형</div>
      <div style="display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap;" id="mpShapes"></div>
      <div class="muted" style="margin-bottom:8px;">색깔</div>
      <div style="display:flex; gap:8px; margin-bottom:16px;" id="mpColors"></div>
      <div class="muted" style="margin-bottom:8px;">표정</div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;" id="mpFaces"></div>
    </div>
    <button class="btn outline" id="logoutBtn" style="margin-top:20px;">로그아웃</button>
  `;
  mountMascot("mpMascot", getMyMascotConfig(), 110);
  const cfg = getMyMascotConfig();
  const shapesEl = document.getElementById("mpShapes");
  Object.keys(MASCOT_SHAPES).forEach(k => {
    const b = document.createElement("button");
    b.className = "btn outline small" + (cfg.shape===k ? " lime" : "");
    b.textContent = MASCOT_SHAPES[k].label;
    b.onclick = () => { cfg.shape = k; saveMascotConfig(cfg); renderMyPage(el); };
    shapesEl.appendChild(b);
  });
  const colorsEl = document.getElementById("mpColors");
  Object.entries(MASCOT_COLORS).forEach(([k,hex]) => {
    const b = document.createElement("button");
    b.style.cssText = `width:32px;height:32px;border-radius:50%;background:${hex};border:3px solid ${cfg.color===k?'var(--c-navy)':'transparent'};`;
    b.onclick = () => { cfg.color = k; saveMascotConfig(cfg); renderMyPage(el); };
    colorsEl.appendChild(b);
  });
  const facesEl = document.getElementById("mpFaces");
  Object.keys(MASCOT_FACES).forEach(k => {
    const b = document.createElement("button");
    b.className = "btn outline small" + (cfg.face===k ? " lime" : "");
    b.textContent = k;
    b.onclick = () => { cfg.face = k; saveMascotConfig(cfg); renderMyPage(el); };
    facesEl.appendChild(b);
  });
  document.getElementById("logoutBtn").onclick = () => signOut(auth);
}
function saveMascotConfig(cfg) { localStorage.setItem("mascotConfig", JSON.stringify(cfg)); }

async function exchangeXpForDiamonds(xpCost, diamondGain, el, target) {
  if ((currentUser.xp||0) < xpCost) { toast(`XP가 부족해요 (필요: ${xpCost})`); return; }
  const newXp = currentUser.xp - xpCost;
  const newDiamonds = (currentUser.diamonds||0) + diamondGain;
  await update(ref(db, `users/${currentUser.uid}`), { xp: newXp, diamonds: newDiamonds });
  currentUser.xp = newXp; currentUser.diamonds = newDiamonds;
  updateStatusBar();
  toast(`💎 다이아 ${diamondGain}개로 교환했어요!`);
  if (target === "shop") renderShop(el); else renderMyPage(el);
}
async function renderDiamondShop(el, pageEl, target) {
  const snap = await get(ref(db, "couponTypes"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  if (list.length === 0) { el.innerHTML = `<div class="muted">아직 선생님이 등록한 쿠폰이 없어요.</div>`; return; }
  el.innerHTML = list.map(c => `
    <div class="shop-item-card">
      <div class="shop-item-icon">🎟️</div>
      <div class="li-body"><div class="li-title">${c.title}</div><div class="li-sub">${c.desc||""}</div></div>
      <button class="btn small" data-buy="${c.id}">💎${c.price||0}</button>
    </div>`).join("");
  el.querySelectorAll("[data-buy]").forEach(b => b.onclick = async () => {
    const c = list.find(x=>x.id===b.dataset.buy);
    const price = c.price || 0;
    if ((currentUser.diamonds||0) < price) { toast("다이아가 부족해요"); return; }
    const newDiamonds = currentUser.diamonds - price;
    await update(ref(db, `users/${currentUser.uid}`), { diamonds: newDiamonds });
    currentUser.diamonds = newDiamonds;
    await push(ref(db, `userCoupons/${currentUser.uid}`), {
      couponTypeId: c.id, title: c.title, desc: c.desc || "",
      reason: "다이아 상점 구매", earnedAt: Date.now(), used: false
    });
    updateStatusBar();
    toast(`"${c.title}" 쿠폰을 구매했어요!`);
    if (target === "shop") renderShop(pageEl); else renderMyPage(pageEl);
  });
}

async function renderMyCoupons(el) {
  const snap = await get(ref(db, `userCoupons/${currentUser.uid}`));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  if (list.length === 0) { el.innerHTML = `<div class="muted">아직 쿠폰이 없어요. 연속학습 7일을 채우면 쿠폰을 받을 수 있어요!</div>`; return; }
  list.sort((a,b) => (b.earnedAt||0) - (a.earnedAt||0));
  el.innerHTML = list.map(c => `
    <div class="shop-item-card">
      <div class="shop-item-icon">${c.used ? "✅" : "🎟️"}</div>
      <div class="li-body"><div class="li-title" style="${c.used?'text-decoration:line-through;color:var(--c-text-soft);':''}">${c.title}</div><div class="li-sub">${c.desc||""} ${c.reason?`· ${c.reason}`:""}</div></div>
      ${!c.used ? `<button class="btn small" data-use="${c.id}">선생님께 제출하기</button>` : '<span class="tag gray">사용완료 ✅</span>'}
    </div>`).join("");
  el.querySelectorAll("[data-use]").forEach(b => b.onclick = async () => {
    const cid = b.dataset.use;
    const c = list.find(x=>x.id===cid);
    await update(ref(db, `userCoupons/${currentUser.uid}/${cid}`), { used: true, usedAt: Date.now() });
    await push(ref(db, "couponRedeemRequests"), { studentUid: currentUser.uid, studentName: currentUser.name, couponTitle: c.title, requestedAt: Date.now(), fulfilled: false });
    await notifyTeachers(`[공부해라] ${currentUser.name} 학생이 쿠폰을 제출했어요: "${c.title}"`);
    toast("쿠폰을 제출했어요! 선생님께 알림이 갔어요.");
    renderMyCoupons(el);
  });
}

// 모든 선생님 기기에 OneSignal 푸시 알림을 보내는 공용 헬퍼
async function notifyTeachers(message) {
  try {
    const usersSnap = await get(ref(db, "users"));
    if (!usersSnap.exists()) return;
    const teacherUids = [];
    usersSnap.forEach(c => { if (c.val().role === "teacher") teacherUids.push(c.key); });
    if (teacherUids.length === 0) return;
    await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "Authorization": `Key ${window.ONESIGNAL_REST_API_KEY}` },
      body: JSON.stringify({
        app_id: window.ONESIGNAL_APP_ID,
        include_aliases: { external_id: teacherUids },
        target_channel: "push",
        headings: { en: "공부해라 📚", ko: "공부해라 📚" },
        contents: { en: message, ko: message }
      })
    });
  } catch (e) { console.warn("선생님 알림 전송 실패:", e); }
}

// ============================================================
// 관리자(선생님) 화면
// ============================================================
function initAdmin() {
  document.getElementById("adminLogoutBtn").onclick = () => signOut(auth);
  document.querySelectorAll("#adminTabbar .tab-btn").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("#adminTabbar .tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderAdminTab(btn.dataset.admintab);
    };
  });
  renderAdminTab("students");
}
async function renderAdminTab(tab) {
  const el = document.getElementById("adminContent");
  el.innerHTML = `<div class="muted text-center">불러오는 중...</div>`;
  if (tab === "students") await renderAdminStudents(el);
  else if (tab === "homework") await renderAdminHomework(el);
  else if (tab === "grammar") renderAdminGrammarInfo(el);
  else if (tab === "passage") await renderAdminPassages(el);
  else if (tab === "examprep") await renderAdminExamPrep(el);
  else if (tab === "listening") await renderAdminListening(el);
  else if (tab === "settings") await renderAdminSettings(el);
}

async function renderAdminSettings(el) {
  const cfgSnap = await get(ref(db, "settings/dailyComponents"));
  const cfg = { grammar: true, speaking: true, listening: true, reading: true, ...(cfgSnap.exists() ? cfgSnap.val() : {}) };
  el.innerHTML = `
    <div class="section-title">일일학습 구성</div>
    <div class="muted" style="margin-bottom:12px;">여기서 켠 항목만 학생들의 "일일학습" 체크리스트에 나타나요. (단어는 항상 필수)</div>
    <div class="card">
      ${["grammar","speaking","listening","reading"].map(k => `
        <label style="display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px solid var(--c-border);">
          <input type="checkbox" class="dcToggle" data-k="${k}" ${cfg[k]?'checked':''}>
          ${({grammar:"문법 암기 학습", speaking:"스피킹 연습", listening:"듣기", reading:"독해 해석(선생님 등록 지문)"})[k]}
        </label>`).join("")}
    </div>
    <button class="btn" id="dcSaveBtn" style="margin-top:14px;">저장</button>
    <div class="section-title" style="margin-top:24px;">쿠폰 종류 관리</div>
    <div id="couponMgr"></div>
    <div class="section-title" style="margin-top:24px;">단어시험 출제 (타이머 서술형)</div>
    <div id="wordTestMgr"></div>
  `;
  document.getElementById("dcSaveBtn").onclick = async () => {
    const newCfg = {};
    el.querySelectorAll(".dcToggle").forEach(cb => newCfg[cb.dataset.k] = cb.checked);
    await set(ref(db, "settings/dailyComponents"), newCfg);
    toast("저장했어요. 학생들은 다음 접속부터 반영돼요.");
  };
  renderCouponManager(document.getElementById("couponMgr"));
  renderTeacherWordTestManager(document.getElementById("wordTestMgr"));
}

async function renderTeacherWordTestManager(el) {
  el.innerHTML = `
    <div class="card">
      <div class="field">
        <label>단어장</label>
        <select id="wtBook">${WORD_BOOKS.map(b=>`<option value="${b.id}">${b.title}</option>`).join("")}</select>
      </div>
      <div class="field">
        <label>Day</label>
        <select id="wtDay"></select>
      </div>
      <div class="field">
        <label>시험 제목 (선택)</label>
        <input type="text" id="wtTitle" placeholder="예: 이번주 단어시험">
      </div>
      <div class="muted" style="margin-bottom:10px;">단어당 15초, 서술형(뜻 직접 입력)으로 출제돼요.</div>
      <button class="btn" id="wtCreateBtn">시험 출제하기</button>
    </div>
    <div id="wtList" style="margin-top:12px;" class="muted">불러오는 중...</div>
  `;
  const fillDays = () => {
    const book = WORD_BOOKS.find(b => b.id === document.getElementById("wtBook").value);
    const days = Object.keys(book.days).map(Number).sort((a,b)=>a-b);
    document.getElementById("wtDay").innerHTML = days.map(d => `<option value="${d}">Day ${d}</option>`).join("");
  };
  document.getElementById("wtBook").onchange = fillDays;
  fillDays();
  document.getElementById("wtCreateBtn").onclick = async () => {
    const bookId = document.getElementById("wtBook").value;
    const day = Number(document.getElementById("wtDay").value);
    const title = document.getElementById("wtTitle").value.trim();
    await push(ref(db, "teacherWordTests"), { bookId, day, title, createdAt: Date.now() });
    toast("단어시험을 출제했어요!");
    renderTeacherWordTestManager(el);
  };
  const snap = await get(ref(db, "teacherWordTests"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const listEl = document.getElementById("wtList");
  if (list.length === 0) { listEl.innerHTML = `<div class="muted">아직 출제한 시험이 없어요.</div>`; return; }
  list.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  listEl.innerHTML = list.map(t => {
    const book = WORD_BOOKS.find(b=>b.id===t.bookId);
    return `<div class="list-item"><div class="li-icon">⏱️</div><div class="li-body"><div class="li-title">${t.title || `${book?.title||''} Day ${t.day}`}</div><div class="li-sub">${book?.title||''} · Day ${t.day}</div></div><button class="btn outline small" data-deltest="${t.id}">삭제</button></div>`;
  }).join("");
  listEl.querySelectorAll("[data-deltest]").forEach(b => b.onclick = async () => { await remove(ref(db, `teacherWordTests/${b.dataset.deltest}`)); renderTeacherWordTestManager(el); });
}

async function renderCouponManager(el) {
  el.innerHTML = `<div class="muted">불러오는 중...</div>`;
  const snap = await get(ref(db, "couponTypes"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  el.innerHTML = `
    <div class="card">
      <div class="field"><input type="text" id="ctTitle" placeholder="쿠폰 이름 (예: 아이스크림 기프티콘)"></div>
      <div class="field"><input type="text" id="ctDesc" placeholder="설명 (예: 사용 시 선생님께 보여주세요)"></div>
      <div class="field"><input type="number" id="ctPrice" placeholder="다이아 가격 (예: 20)" min="1"></div>
      <button class="btn outline small" id="ctAddBtn">쿠폰 종류 추가</button>
      <button class="btn outline small" id="ctSeedBtn" style="margin-left:6px;">기본 3종 추가 (숙제 면제권·일일학습 면제권·아이스크림)</button>
    </div>
    <div id="ctList" style="margin-top:10px;">${list.length===0 ? '<div class="muted">아직 없음</div>' : list.map(c => `
      <div class="list-item"><div class="li-body"><div class="li-title">${c.title} <span class="tag">💎${c.price||0}</span></div><div class="li-sub">${c.desc||""}</div></div>
      <button class="btn outline small" data-delct="${c.id}">삭제</button></div>`).join("")}</div>
    <div class="section-title" style="margin-top:20px;">사용 요청 대기중</div>
    <div id="ctRedeemList" class="muted">불러오는 중...</div>
  `;
  document.getElementById("ctAddBtn").onclick = async () => {
    const title = document.getElementById("ctTitle").value.trim();
    if (!title) return;
    const price = Number(document.getElementById("ctPrice").value) || 0;
    await push(ref(db, "couponTypes"), { title, desc: document.getElementById("ctDesc").value.trim(), price });
    renderCouponManager(el);
  };
  document.getElementById("ctSeedBtn").onclick = async () => {
    const defaults = [
      { title: "하루 숙제 면제권", desc: "숙제 하나를 면제받을 수 있어요. 선생님께 보여주세요.", price: 15 },
      { title: "하루 일일학습 면제권", desc: "일일학습 하루치를 면제받을 수 있어요.", price: 15 },
      { title: "아이스크림 기프티콘", desc: "선생님께 사용 요청하고 받아가세요 🍦", price: 20 }
    ];
    for (const d of defaults) await push(ref(db, "couponTypes"), d);
    renderCouponManager(el);
  };
  el.querySelectorAll("[data-delct]").forEach(b => b.onclick = async () => { await remove(ref(db, `couponTypes/${b.dataset.delct}`)); renderCouponManager(el); });

  const redeemSnap = await get(ref(db, "couponRedeemRequests"));
  const redeemList = [];
  if (redeemSnap.exists()) redeemSnap.forEach(c => { const v = c.val(); if (!v.fulfilled) redeemList.push({ id: c.key, ...v }); });
  const rl = document.getElementById("ctRedeemList");
  rl.innerHTML = redeemList.length===0 ? '<div class="muted">없음</div>' : redeemList.map(r => `
    <div class="list-item"><div class="li-body"><div class="li-title">${r.studentName}</div><div class="li-sub">${r.couponTitle}</div></div>
    <button class="btn small" data-fulfill="${r.id}">지급 완료 처리</button></div>`).join("");
  rl.querySelectorAll("[data-fulfill]").forEach(b => b.onclick = async () => { await update(ref(db, `couponRedeemRequests/${b.dataset.fulfill}`), { fulfilled: true }); renderCouponManager(el); });
}

async function renderAdminStudents(el) {
  const snap = await get(ref(db, "users"));
  const students = [];
  if (snap.exists()) snap.forEach(c => { const v = c.val(); if (v.role === "student") students.push({ uid: c.key, ...v }); });
  const rows = await Promise.all(students.map(async s => {
    const pSnap = await get(ref(db, `dailyProgress/${s.uid}/${todayKey}`));
    const p = pSnap.exists() ? pSnap.val() : null;
    const done = p ? isFullyCompleted(p) : false;
    return { ...s, done };
  }));
  el.innerHTML = `<div class="section-title">학생 현황 (${todayKey})</div>` + rows.map(s => `
    <div class="list-item">
      <div class="li-icon">${s.done ? "✅" : "⬜️"}</div>
      <div class="li-body">
        <div class="li-title">${s.name}</div>
        <div class="li-sub">🔥${s.streak||0} · ⭐${s.xp||0} · ${s.done ? "오늘 완료" : "오늘 미완료"}</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <button class="btn small" data-poke="${s.uid}">🔔 콕 찌르기</button>
        <button class="btn outline small" data-view="${s.uid}">학생화면 보기</button>
        <button class="btn outline small" data-detail="${s.uid}">상세</button>
      </div>
    </div>
  `).join("");
  el.querySelectorAll("[data-detail]").forEach(b => b.onclick = () => renderAdminStudentDetail(el, rows.find(r=>r.uid===b.dataset.detail)));
  el.querySelectorAll("[data-view]").forEach(b => b.onclick = () => enterStudentPreview(rows.find(r=>r.uid===b.dataset.view)));
  el.querySelectorAll("[data-poke]").forEach(b => b.onclick = async () => {
    const uid = b.dataset.poke;
    const message = `${currentUser.name} 선생님이 콕 찌르셨어요! 오늘 학습 잊지 마세요 🔥`;
    await push(ref(db, "pokeRequests"), {
      studentUid: uid, from: currentUser.name, message, createdAt: Date.now()
    });
    // OneSignal로 바로 전송: 그램(내 컴퓨터)에서 send-pokes.js를 안 켜놔도 나가요.
    try {
      const res = await fetch("https://api.onesignal.com/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Authorization": `Key ${window.ONESIGNAL_REST_API_KEY}`
        },
        body: JSON.stringify({
          app_id: window.ONESIGNAL_APP_ID,
          include_aliases: { external_id: [uid] },
          target_channel: "push",
          headings: { en: "공부해라 📚", ko: "공부해라 📚" },
          contents: { en: message, ko: message }
        })
      });
      if (!res.ok) throw new Error("OneSignal 전송 실패");
      toast("콕 찌르기 알림을 보냈어요! ⚡ (컴퓨터 안 켜놔도 바로 감)");
    } catch (e) {
      toast("콕 찌르기를 기록했어요. (OneSignal 설정을 확인해주세요 — js/onesignal-config.js)");
    }
  });
}

// ============ 선생님이 학생 계정 없이 학생화면 미리보기 ============
let teacherBackup = null;
async function enterStudentPreview(student) {
  teacherBackup = currentUser;
  currentUser = { ...student, uid: student.uid };
  todayKey = dateKey(new Date());
  showScreen("screen-main");
  await loadProgress();
  updateStatusBar();
  initStudentTabs();
  renderTab("home");
  let banner = document.getElementById("previewBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "previewBanner";
    banner.style.cssText = "background:var(--c-red); color:white; padding:10px 14px; display:flex; align-items:center; gap:10px; font-size:13px; font-weight:700;";
    banner.innerHTML = `<span style="flex:1;">🔍 ${student.name} 학생화면 미리보는 중</span><button class="btn small" id="exitPreviewBtn" style="background:white; color:var(--c-red); box-shadow:none;">관리자로 돌아가기</button>`;
    document.getElementById("screen-main").prepend(banner);
  }
  banner.style.display = "flex";
  document.getElementById("exitPreviewBtn").onclick = exitStudentPreview;
}
async function exitStudentPreview() {
  if (!teacherBackup) return;
  currentUser = teacherBackup;
  teacherBackup = null;
  const banner = document.getElementById("previewBanner");
  if (banner) banner.style.display = "none";
  showScreen("screen-admin");
  initAdmin();
}

async function renderAdminStudentDetail(el, student) {
  const weekRows = [];
  for (let i=0;i<7;i++) {
    const d = new Date(); d.setDate(d.getDate()-i);
    const key = dateKey(d);
    const snap = await get(ref(db, `dailyProgress/${student.uid}/${key}`));
    const done = snap.exists() ? isFullyCompleted(snap.val()) : false;
    weekRows.push({ key, done });
  }
  const incomplete = weekRows.filter(r=>!r.done).length;
  el.innerHTML = `
    <button class="btn outline small" id="backBtn" style="margin-bottom:14px;">← 목록으로</button>
    <div class="display" style="font-size:20px; margin-bottom:14px;">${student.name}</div>
    <div class="section-title">최근 7일</div>
    ${weekRows.map(r => `<div class="list-item"><div class="li-body">${r.key}</div><div>${r.done?'완료 ✅':'미완료 ❌'}</div></div>`).join("")}
    ${incomplete >= 3 ? `<div class="tag" style="background:var(--c-red); margin-bottom:16px;">⚠️ 이번 주 미완료 ${incomplete}일 - 부모님 알림 대상</div>` : ""}
    <div class="section-title">미학습 알림 설정</div>
    <div class="card">
      <label style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
        <input type="checkbox" id="notifyToggle" ${student.notifyParentEnabled !== false ? 'checked' : ''}> 이번 주 3일 이상 미학습 시 선생님에게 알림
      </label>
      <div class="field"><label style="font-size:12px;" class="muted">부모님 연락처</label><input type="text" id="parentPhoneInput" placeholder="010-1234-5678" value="${student.parentPhone||''}"></div>
      <button class="btn small" id="saveParentBtn">설정 저장</button>
      ${student.parentPhone ? `<button class="btn outline small" id="smsLinkBtn" style="margin-top:8px; margin-left:6px;">📱 부모님께 문자 보내기</button>
      <div class="muted" style="margin-top:6px; font-size:11.5px;">누르면 내 폰의 문자 앱이 번호·내용까지 채워진 채로 열려요. 마지막 "전송"만 직접 누르면 돼요 (내 요금제로 나가요, 별도 비용·설정 없음).</div>` : `<div class="muted" style="margin-top:8px; font-size:11.5px;">부모님 번호를 저장하면 원클릭 문자 버튼이 여기 나타나요.</div>`}
    </div>
    <div class="section-title">${student.name}에게 알림 보내기</div>
    <div class="card">
      <div class="field"><textarea id="teacherMsgInput" rows="2" placeholder="예: 오늘 숙제 꼭 확인해줘!"></textarea></div>
      <button class="btn small" id="sendMsgBtn">알림 보내기 🔔</button>
    </div>
  `;
  document.getElementById("backBtn").onclick = () => renderAdminTab("students");
  if (student.parentPhone) {
    document.getElementById("smsLinkBtn").onclick = () => {
      const msg = `${student.name} 학생이 지난주 3일 이상(${incomplete}일) 연속학습을 하지 않았습니다. 확인 부탁드립니다.`;
      const digits = student.parentPhone.replace(/[^0-9+]/g, "");
      window.location.href = `sms:${digits}?body=${encodeURIComponent(msg)}`;
    };
  }
  document.getElementById("sendMsgBtn").onclick = async () => {
    const msg = document.getElementById("teacherMsgInput").value.trim();
    if (!msg) return;
    try {
      await fetch("https://api.onesignal.com/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", "Authorization": `Key ${window.ONESIGNAL_REST_API_KEY}` },
        body: JSON.stringify({
          app_id: window.ONESIGNAL_APP_ID,
          include_aliases: { external_id: [student.uid] },
          target_channel: "push",
          headings: { en: `${currentUser.name} 선생님`, ko: `${currentUser.name} 선생님` },
          contents: { en: msg, ko: msg }
        })
      });
      toast("알림을 보냈어요!");
      document.getElementById("teacherMsgInput").value = "";
    } catch (e) {
      toast("알림 전송에 실패했어요. OneSignal 설정을 확인해주세요.");
    }
  };
  document.getElementById("saveParentBtn").onclick = async () => {
    await update(ref(db, `users/${student.uid}`), {
      notifyParentEnabled: document.getElementById("notifyToggle").checked,
      parentPhone: document.getElementById("parentPhoneInput").value
    });
    toast("저장했어요.");
  };
}

async function renderAdminHomework(el) {
  const studentsSnap = await get(ref(db, "users"));
  const students = [];
  if (studentsSnap.exists()) studentsSnap.forEach(c => { const v=c.val(); if (v.role==="student") students.push({uid:c.key, name:v.name}); });
  el.innerHTML = `
    <div class="section-title">숙제 등록</div>
    <div class="card">
      <div style="display:flex; gap:8px; margin-bottom:14px;">
        <button class="btn small" id="hwTypeGeneral" style="flex:1;">일반 숙제</button>
        <button class="btn outline small" id="hwTypeVocab" style="flex:1;">단어 암기 숙제</button>
      </div>
      <div class="field"><label>대상</label><select id="hwTarget"><option value="all">전체 학생 공통</option>${students.map(s=>`<option value="${s.uid}">${s.name}</option>`).join("")}</select></div>
      <div id="hwGeneralFields">
        <div class="field"><label>제목</label><input type="text" id="hwTitle"></div>
        <div class="field"><label>상세 (선택)</label><input type="text" id="hwDetail"></div>
      </div>
      <div id="hwVocabFields" style="display:none;">
        <div class="field"><label>단어장</label><select id="hwVocabBook">${WORD_BOOKS.map(b=>`<option value="${b.id}">${b.title}</option>`).join("")}</select></div>
        <div class="field"><label>Day</label><select id="hwVocabDay"></select></div>
        <div class="muted" style="margin-bottom:10px;">학생 화면에는 암기 페이지 → 단어당 15초 타이핑 테스트 순서로 나가요.</div>
      </div>
      <div class="field"><label>게시 시작일 (숙제 내주는 날)</label><input type="date" id="hwStart" value="${todayKey}"></div>
      <div class="field"><label>마감일 (다음 수업일)</label><input type="date" id="hwDue" value="${todayKey}"></div>
      <button class="btn" id="hwAddBtn">등록</button>
    </div>
    <div class="section-title">등록된 숙제</div>
    <div id="hwAdminList" class="muted">불러오는 중...</div>
  `;
  let hwType = "general";
  function refreshHwTypeUI() {
    document.getElementById("hwTypeGeneral").classList.toggle("outline", hwType!=="general");
    document.getElementById("hwTypeVocab").classList.toggle("outline", hwType!=="vocab");
    document.getElementById("hwGeneralFields").style.display = hwType==="general" ? "block" : "none";
    document.getElementById("hwVocabFields").style.display = hwType==="vocab" ? "block" : "none";
  }
  function refreshDayOptions() {
    const book = WORD_BOOKS.find(b => b.id === document.getElementById("hwVocabBook").value);
    const days = Object.keys(book.days).map(Number).sort((a,b)=>a-b);
    document.getElementById("hwVocabDay").innerHTML = days.map(d => `<option value="${d}">Day ${d} (${book.days[d].length}개)</option>`).join("");
  }
  document.getElementById("hwTypeGeneral").onclick = () => { hwType = "general"; refreshHwTypeUI(); };
  document.getElementById("hwTypeVocab").onclick = () => { hwType = "vocab"; refreshHwTypeUI(); refreshDayOptions(); };
  document.getElementById("hwVocabBook").onchange = refreshDayOptions;
  refreshDayOptions();
  document.getElementById("hwAddBtn").onclick = async () => {
    const target = document.getElementById("hwTarget").value;
    const due = document.getElementById("hwDue").value;
    const start = document.getElementById("hwStart").value;
    if (hwType === "vocab") {
      const bookId = document.getElementById("hwVocabBook").value;
      const day = Number(document.getElementById("hwVocabDay").value);
      const book = WORD_BOOKS.find(b => b.id === bookId);
      await push(ref(db, "homeworkAssignments"), {
        studentUid: target, type: "vocab",
        title: `단어 암기: ${book.title} Day ${day}`,
        detail: `${(book.days[day]||[]).length}개 단어 · 15초 타이핑 테스트`,
        wordBookId: bookId, wordDay: day,
        startDate: start, dueDate: due, createdBy: currentUser.name, completed: false
      });
    } else {
      const title = document.getElementById("hwTitle").value.trim();
      if (!title) return;
      await push(ref(db, "homeworkAssignments"), {
        studentUid: target, type: "general",
        title, detail: document.getElementById("hwDetail").value,
        startDate: start, dueDate: due, createdBy: currentUser.name, completed: false
      });
    }
    renderAdminHomework(el);
  };
  const snap = await get(ref(db, "homeworkAssignments"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  list.sort((a,b) => b.dueDate.localeCompare(a.dueDate));
  const listEl = document.getElementById("hwAdminList");
  listEl.innerHTML = list.length === 0 ? '<div class="muted">없음</div>' : list.map(h => `
    <div class="list-item">
      <div class="li-body"><div class="li-title">${h.title} ${h.completed?'<span class="tag lime">완료</span>':''}</div>
      <div class="li-sub">${students.find(s=>s.uid===h.studentUid)?.name || (h.studentUid==='all'?'전체':'?')} · 마감 ${h.dueDate}</div></div>
      <button class="btn outline small" data-del="${h.id}">삭제</button>
    </div>`).join("");
  listEl.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { await remove(ref(db, `homeworkAssignments/${b.dataset.del}`)); renderAdminHomework(el); });
}

function renderAdminGrammarInfo(el) {
  el.innerHTML = `<div class="card muted">문법노트 15개 항목은 앱에 기본 내장되어 있어서 별도 등록이 필요 없어요. 학생 화면 "문법" 탭에서 바로 확인 가능합니다.</div>`;
}

async function renderAdminExamPrep(el) {
  const studentsSnap = await get(ref(db, "users"));
  const students = [];
  if (studentsSnap.exists()) studentsSnap.forEach(c => { const v=c.val(); if (v.role==="student") students.push({uid:c.key, name:v.name}); });
  el.innerHTML = `
    <div class="section-title">내신대비 지문 추가</div>
    <div class="card">
      <div class="muted" style="margin-bottom:10px;">Lesson 3(Together with Animals) 대화문 6개를 한 번에 추가해요. 이미 추가한 지문은 건너뛰어요.</div>
      <button class="btn small" id="npSeedBtn">Lesson 3 전체 추가</button>
    </div>
    <div class="card" style="margin-top:12px;">
      <div class="muted" style="margin-bottom:10px;">새 지문을 JSON으로 붙여넣어 추가할 수 있어요 (배포 없이 바로 반영돼요).</div>
      <div class="field"><textarea id="npJsonInput" rows="4" placeholder='{"unitTitle":"...", "title":"...", "type":"passage", "sentences":[...], "vocab":[...]}'></textarea></div>
      <button class="btn outline small" id="npJsonAddBtn">JSON으로 추가</button>
    </div>
    <div class="section-title" style="margin-top:20px;">등록된 내신대비 지문</div>
    <div id="npAdminList" class="muted">불러오는 중...</div>
  `;
  document.getElementById("npSeedBtn").onclick = async () => {
    const existingSnap = await get(ref(db, "examPrepPassages"));
    const existingTitles = new Set();
    if (existingSnap.exists()) existingSnap.forEach(c => existingTitles.add(c.val().title));
    let added = 0;
    for (const p of EXAM_PREP_SEED) {
      if (existingTitles.has(p.title)) continue;
      await push(ref(db, "examPrepPassages"), { ...p, targetUids: ["all"] });
      added++;
    }
    toast(added > 0 ? `${added}개 지문을 추가했어요!` : "이미 다 추가되어 있어요.");
    renderAdminExamPrep(el);
  };
  document.getElementById("npJsonAddBtn").onclick = async () => {
    const raw = document.getElementById("npJsonInput").value.trim();
    if (!raw) return;
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) { toast("JSON 형식이 올바르지 않아요."); return; }
    const items = Array.isArray(parsed) ? parsed : [parsed];
    for (const p of items) await push(ref(db, "examPrepPassages"), { ...p, targetUids: p.targetUids || ["all"] });
    toast(`${items.length}개 지문을 추가했어요!`);
    document.getElementById("npJsonInput").value = "";
    renderAdminExamPrep(el);
  };

  const snap = await get(ref(db, "examPrepPassages"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const listEl = document.getElementById("npAdminList");
  if (list.length === 0) { listEl.innerHTML = `<div class="muted">아직 등록된 지문이 없어요.</div>`; return; }
  listEl.innerHTML = list.map(p => `
    <div class="card" style="margin-bottom:10px;">
      <div class="li-title">${p.title}</div>
      <div class="muted" style="margin-bottom:8px;">${p.unitTitle||""} · ${(p.sentences||[]).length}문장 · ${(p.vocab||[]).length}단어</div>
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
        <input type="checkbox" id="npAll-${p.id}" ${(p.targetUids||[]).includes("all")?"checked":""}> <label for="npAll-${p.id}" style="margin:0; font-size:13px;">전체 학생 공통</label>
      </div>
      <div id="npStu-${p.id}" style="display:${(p.targetUids||[]).includes("all")?"none":"flex"}; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        ${students.map(s=>`<label style="display:flex; align-items:center; gap:4px; font-size:13px;"><input type="checkbox" class="npStu-${p.id}" value="${s.uid}" ${(p.targetUids||[]).includes(s.uid)?"checked":""}>${s.name}</label>`).join("")}
      </div>
      <button class="btn outline small" data-npsave="${p.id}">공개 대상 저장</button>
      <button class="btn outline small" data-npdel="${p.id}" style="margin-left:6px;">삭제</button>
    </div>
  `).join("");
  list.forEach(p => {
    document.getElementById(`npAll-${p.id}`).onchange = (e) => {
      document.getElementById(`npStu-${p.id}`).style.display = e.target.checked ? "none" : "flex";
    };
  });
  listEl.querySelectorAll("[data-npsave]").forEach(b => b.onclick = async () => {
    const id = b.dataset.npsave;
    const allChecked = document.getElementById(`npAll-${id}`).checked;
    const targetUids = allChecked ? ["all"] : [...el.querySelectorAll(`.npStu-${id}:checked`)].map(c=>c.value);
    await update(ref(db, `examPrepPassages/${id}`), { targetUids });
    toast("공개 대상을 저장했어요.");
  });
  listEl.querySelectorAll("[data-npdel]").forEach(b => b.onclick = async () => {
    await remove(ref(db, `examPrepPassages/${b.dataset.npdel}`));
    renderAdminExamPrep(el);
  });
}

async function renderAdminPassages(el) {
  const studentsSnap = await get(ref(db, "users"));
  const students = [];
  if (studentsSnap.exists()) studentsSnap.forEach(c => { const v=c.val(); if (v.role==="student") students.push({uid:c.key, name:v.name}); });
  el.innerHTML = `
    <div class="section-title">지문 등록</div>
    <div class="card">
      <div class="field"><label>제목</label><input type="text" id="psTitle"></div>
      <div class="field"><label>공개 대상</label>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
          <input type="checkbox" id="psTargetAll" checked> <label for="psTargetAll" style="margin:0;">전체 학생 공통</label>
        </div>
        <div id="psTargetStudents" style="display:none; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          ${students.map(s=>`<label style="display:flex; align-items:center; gap:4px; font-size:13px;"><input type="checkbox" class="psTargetStu" value="${s.uid}">${s.name}</label>`).join("")}
        </div>
        <div class="muted" style="font-size:12px;">Pjy 학생은 어떤 경우든 항상 자동 포함돼요.</div>
      </div>
      <div class="field"><label style="display:flex; align-items:center; gap:8px;"><input type="checkbox" id="psIncludeDaily"> 일일학습에 포함 (숙제처럼 매일 완료해야 하는 항목으로)</label></div>
      <div class="muted" style="margin-bottom:8px;">문장 추가 (영어/한글/문법분석은 선택)</div>
      <div class="field"><input type="text" id="psEn" placeholder="영어 원문"></div>
      <div class="field"><input type="text" id="psKr" placeholder="한글 해석"></div>
      <div class="field"><input type="text" id="psNote" placeholder="문법 분석 (독해 대상 문장이면 입력)"></div>
      <button class="btn outline small" id="psAddSentence" style="margin-bottom:12px;">문장 추가</button>
      <div id="psSentenceList" class="muted" style="margin-bottom:12px;"></div>
      <button class="btn" id="psSaveBtn">지문 저장</button>
    </div>
    <div class="section-title">등록된 지문</div>
    <div id="psAdminList" class="muted">불러오는 중...</div>
  `;
  document.getElementById("psTargetAll").onchange = (e) => {
    document.getElementById("psTargetStudents").style.display = e.target.checked ? "none" : "flex";
  };
  let sentences = [];
  document.getElementById("psAddSentence").onclick = () => {
    const en = document.getElementById("psEn").value.trim();
    const kr = document.getElementById("psKr").value.trim();
    if (!en || !kr) return;
    sentences.push({ order: sentences.length, english: en, korean: kr, grammarNote: document.getElementById("psNote").value || null });
    document.getElementById("psEn").value=""; document.getElementById("psKr").value=""; document.getElementById("psNote").value="";
    document.getElementById("psSentenceList").textContent = `${sentences.length}개 문장 추가됨`;
  };
  document.getElementById("psSaveBtn").onclick = async () => {
    const title = document.getElementById("psTitle").value.trim();
    if (!title || sentences.length === 0) return toast("제목과 문장을 입력하세요");
    const targetAll = document.getElementById("psTargetAll").checked;
    const targetUids = targetAll ? ["all"] : [...el.querySelectorAll(".psTargetStu:checked")].map(c=>c.value);
    await push(ref(db, "passages"), {
      title, source: "고1 모의고사", sentences, gradeLevel: "high",
      targetUids, includeInDaily: document.getElementById("psIncludeDaily").checked
    });
    toast("저장했어요");
    renderAdminPassages(el);
  };
  const snap = await get(ref(db, "passages"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const listEl = document.getElementById("psAdminList");
  listEl.innerHTML = list.length===0 ? '<div class="muted">없음</div>' : list.map(p => `
    <div class="list-item"><div class="li-body"><div class="li-title">${p.title} ${p.includeInDaily?'<span class="tag lime">일일학습</span>':''}</div><div class="li-sub">${(p.sentences||[]).length}문장 · ${(p.targetUids||["all"]).includes("all")?"전체":"일부 학생"}</div></div>
    <button class="btn outline small" data-del="${p.id}">삭제</button></div>`).join("");
  listEl.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { await remove(ref(db,`passages/${b.dataset.del}`)); renderAdminPassages(el); });
}

async function renderAdminListening(el) {
  el.innerHTML = `
    <div class="section-title">듣기 세트 등록</div>
    <div class="card">
      <div class="field"><label>세트 제목</label><input type="text" id="lsTitle"></div>
      <div class="field"><label>정답 문장</label><input type="text" id="lsSentence"></div>
      <div class="field"><label>유형</label>
        <select id="lsMode"><option value="choice">단어 선택</option><option value="dictation">받아쓰기</option><option value="fillBlank">빈칸채우기</option></select>
      </div>
      <div class="field"><label>선택지 (콤마로 구분, 선택유형일 때만)</label><input type="text" id="lsChoices"></div>
      <div class="field"><label>빈칸 문장 (빈칸채우기 유형일 때만)</label><input type="text" id="lsBlankSentence"></div>
      <div class="field"><label>정답</label><input type="text" id="lsAnswer"></div>
      <button class="btn outline small" id="lsAddItem" style="margin-bottom:12px;">문항 추가</button>
      <div id="lsItemList" class="muted" style="margin-bottom:12px;"></div>
      <button class="btn" id="lsSaveBtn">세트 저장</button>
    </div>
    <div class="section-title">등록된 세트</div>
    <div id="lsAdminList" class="muted">불러오는 중...</div>
  `;
  let items = [];
  document.getElementById("lsAddItem").onclick = () => {
    const sentenceText = document.getElementById("lsSentence").value.trim();
    const answer = document.getElementById("lsAnswer").value.trim();
    if (!sentenceText || !answer) return;
    const mode = document.getElementById("lsMode").value;
    items.push({
      sentenceText, mode, answer,
      choices: mode==="choice" ? document.getElementById("lsChoices").value.split(",").map(s=>s.trim()) : null,
      blankSentence: mode==="fillBlank" ? document.getElementById("lsBlankSentence").value : null
    });
    document.getElementById("lsSentence").value=""; document.getElementById("lsAnswer").value=""; document.getElementById("lsChoices").value=""; document.getElementById("lsBlankSentence").value="";
    document.getElementById("lsItemList").textContent = `${items.length}개 문항 추가됨`;
  };
  document.getElementById("lsSaveBtn").onclick = async () => {
    const title = document.getElementById("lsTitle").value.trim();
    if (!title || items.length===0) return toast("제목과 문항을 입력하세요");
    await push(ref(db, "listeningSets"), { title, items });
    toast("저장했어요");
    renderAdminListening(el);
  };
  const snap = await get(ref(db, "listeningSets"));
  const list = [];
  if (snap.exists()) snap.forEach(c => list.push({ id: c.key, ...c.val() }));
  const listEl = document.getElementById("lsAdminList");
  listEl.innerHTML = list.length===0 ? '<div class="muted">없음</div>' : list.map(s => `
    <div class="list-item"><div class="li-body"><div class="li-title">${s.title}</div><div class="li-sub">${(s.items||[]).length}문항</div></div>
    <button class="btn outline small" data-del="${s.id}">삭제</button></div>`).join("");
  listEl.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { await remove(ref(db,`listeningSets/${b.dataset.del}`)); renderAdminListening(el); });
}

// Service Worker 등록
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
}
