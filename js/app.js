/**
 * STUDY QUEST — メインアプリケーションコントローラー
 */

import { APP_CONFIG } from "./config.js";
import {
  SUBJECT_PALETTE,
  TIMER_MODES,
  BRAIN_BREAK_TIPS,
  FORGETTING_INTERVALS,
  WEEKLY_BOSSES,
  STUDY_STYLES,
  MISSION_PRESETS,
  IF_THEN_PRESETS,
  DIFFICULTY_REWARDS,
  COMPANIONS,
  STARTER_IDS,
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORIES,
} from "./data.js";
import { renderCompanionSVG, renderBossSVG } from "./art.js";
import { renderExamTrendChart, renderExamBarChart, renderWeeklyActivityChart } from "./charts.js";
import {
  uid,
  toDateKey,
  parseDateKey,
  addDays,
  diffDays,
  getWeekStartKey,
  formatMinutes,
  getLevelInfo,
  createDefaultState,
  loadState,
  saveState,
  normalizeState,
  recordActivityForStreak,
  encodeTransferCode,
  decodeTransferCode,
} from "./storage.js";

// ============================================================================
// App State & Runtime Variables
// ============================================================================

let state = loadState();
let currentView = "home";
let weekOffset = 0;
let activeExamId = state.exams[0]?.id || "exam_1";
let examChartSubjectFilter = "AVG";
let dexRarityFilter = "ALL";
let dexOwnedFilter = "ALL";
let dexCategoryFilter = "ALL";
let dexSearchQuery = "";
let badgeStatusFilter = "ALL";
let badgeCategoryFilter = "ALL";
let partnerQuoteIndex = 0;

// Timer Runtime
const RING_CIRCUMFERENCE = 2 * Math.PI * 104; // 653.45
const timer = {
  modeId: "pomodoro",
  phase: "focus", // 'focus' | 'break'
  running: false,
  totalSeconds: TIMER_MODES.pomodoro.focusMin * 60,
  remainingSeconds: TIMER_MODES.pomodoro.focusMin * 60,
  endAt: null,
  intervalId: null,
  accumulatedFocusMinutes: 0, // tracks ignite -> +10/+25 chaining
  linkedPlanId: null,
};

// ============================================================================
// Utilities
// ============================================================================

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSubject(id) {
  if (id === "all") return { id: "all", name: "全科目", color: "#1E6B52" };
  return state.subjects.find((s) => s.id === id) || state.subjects[0] || { id: "other", name: "その他", color: "#6C7871" };
}

function getCompanion(id) {
  return COMPANIONS.find((c) => c.id === id) || COMPANIONS[0];
}

function getPartner() {
  return getCompanion(state.collection.partnerId);
}

function persist() {
  const ok = saveState(state);
  const el = $("#save-indicator");
  if (el) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    el.textContent = ok ? `端末に自動保存済み (${hh}:${mm})` : "保存エラー（容量を確認）";
  }
}

function showToast(message, variant = "default") {
  const container = $("#toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${variant === "success" ? "toast-success" : variant === "gold" ? "toast-gold" : ""}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    el.style.transition = "all 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

/** 優しいベルチャイム（Web Audio API） */
function playChime(type = "complete") {
  if (!state.profile.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = type === "levelup" ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.13;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  } catch {
    // ignore audio block
  }
}

// ============================================================================
// Modal Controller
// ============================================================================

function openModal(title, bodyHtml, onReady) {
  $("#app-modal-title").textContent = title;
  const body = $("#app-modal-body");
  body.innerHTML = bodyHtml;
  $("#app-modal").classList.remove("hidden");
  if (typeof onReady === "function") onReady(body);
}

function closeModal() {
  $("#app-modal").classList.add("hidden");
  $("#app-modal-body").innerHTML = "";
}

// ============================================================================
// RPG Rewards, Level-Up & Achievements
// ============================================================================

function grantRewards({ exp = 0, coins = 0, tickets = 0, reason = "", recordStreak = false }) {
  const beforeLv = getLevelInfo(state.rpg.totalExp).level;
  state.rpg.totalExp += exp;
  state.rpg.coins += coins;
  state.rpg.tickets += tickets;

  let freezeNotice = false;
  if (recordStreak) {
    const res = recordActivityForStreak(state);
    freezeNotice = res.freezeUsed;
  }

  const afterInfo = getLevelInfo(state.rpg.totalExp);
  const leveledUp = afterInfo.level > beforeLv;

  if (leveledUp) {
    // レベルアップごほうび：5レベルごとに召喚チケット＋おやすみチケット補充
    const lvBonusCoins = 30;
    state.rpg.coins += lvBonusCoins;
    if (afterInfo.level % 3 === 0) {
      state.rpg.tickets += 1;
    }
    if (afterInfo.level % 5 === 0 && state.rpg.freezeTickets < 3) {
      state.rpg.freezeTickets += 1;
    }
  }

  const newlyUnlocked = checkAchievements();
  persist();
  renderAll();

  if (freezeNotice) {
    showToast("🧊 おやすみチケットを1枚使って連続記録を守ったよ！", "gold");
  }
  if (reason) {
    const parts = [];
    if (exp) parts.push(`+${exp} EXP`);
    if (coins) parts.push(`+${coins} 🪙`);
    if (tickets) parts.push(`+${tickets} 🎟️`);
    showToast(`${reason}（${parts.join(" / ")}）`, "success");
  }
  notifyAchievements(newlyUnlocked);

  if (leveledUp) {
    playChime("levelup");
    const partner = getPartner();
    openModal(
      "🎉 レベルアップ！",
      `
      <div class="gacha-reveal">
        <div class="gacha-reveal-art">${renderCompanionSVG(partner)}</div>
        <span class="tag-gold">LEVEL UP!</span>
        <h3 style="font-size:1.5rem">Lv.${beforeLv} → Lv.${afterInfo.level}</h3>
        <p style="font-weight:700;color:var(--emerald-700)">称号：${esc(afterInfo.title)}</p>
        <div class="quote-box">
          <strong>${esc(partner.name)}：</strong>「レベルアップおめでとう！コツコツ続ける姿、ほんとにかっこいいよ！」
        </div>
        <p style="font-size:0.85rem;color:var(--gold-600);font-weight:700">
          レベルアップ報酬：+30 🪙 ${afterInfo.level % 3 === 0 ? "＆ 召喚チケット +1 🎟️" : ""}
        </p>
        <button type="button" class="btn btn-primary btn-full" id="close-lvup-btn">やったね！冒険をつづける</button>
      </div>
      `,
      (body) => {
        $("#close-lvup-btn", body).addEventListener("click", closeModal);
      }
    );
  }
}

function notifyAchievements(list) {
  list.forEach((ach) => {
    const tStr = ach.rewardTickets ? ` / +${ach.rewardTickets} 🎟️` : "";
    showToast(`🏅 実績解除「${ach.title}」 +${ach.rewardCoins} 🪙${tStr}`, "gold");
  });
}

function checkAchievements() {
  const newlyUnlocked = [];
  ACHIEVEMENTS.forEach((ach) => {
    if (!state.achievementsUnlocked.includes(ach.id) && ach.check(state)) {
      state.achievementsUnlocked.push(ach.id);
      state.rpg.coins += ach.rewardCoins || 0;
      if (ach.rewardTickets) {
        state.rpg.tickets += ach.rewardTickets;
      }
      newlyUnlocked.push(ach);
    }
  });
  return newlyUnlocked;
}

// ============================================================================
// Navigation & View Rendering
// ============================================================================

function switchView(viewId) {
  currentView = viewId;
  $$(".view-section").forEach((el) => el.classList.toggle("active", el.id === `view-${viewId}`));
  $$(".nav-item").forEach((el) => el.classList.toggle("active", el.dataset.view === viewId));
  $$(".mobile-nav-item").forEach((el) => el.classList.toggle("active", el.dataset.view === viewId));
  renderAll();
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
}

function populateSubjectSelects() {
  const selects = ["#ignition-subject-select", "#focus-subject", "#manual-subject"];
  selects.forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    const prev = el.value;
    el.innerHTML = state.subjects
      .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
      .join("");
    if (prev && state.subjects.some((s) => s.id === prev)) {
      el.value = prev;
    }
  });
}

function renderSidebarAndHeader() {
  const lv = getLevelInfo(state.rpg.totalExp);
  const partner = getPartner();
  const sidebarHero = $("#sidebar-hero");
  if (sidebarHero) {
    sidebarHero.innerHTML = `
      <div class="sidebar-hero-top">
        <div class="sidebar-partner-mini">${renderCompanionSVG(partner)}</div>
        <div>
          <div class="sidebar-hero-name">${esc(state.profile.name)}</div>
          <div class="sidebar-hero-title">Lv.${lv.level} ${esc(lv.title)}</div>
        </div>
      </div>
      <div class="sidebar-xp-row">
        <span>EXP</span>
        <span>${lv.currentExp} / ${lv.neededExp}</span>
      </div>
      <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${lv.pct}%"></div></div>
      <div class="sidebar-mini-stats">
        <div class="sidebar-mini-pill" title="連続学習日数">🔥 ${state.streak.current}日</div>
        <div class="sidebar-mini-pill" title="スターコイン">🪙 ${state.rpg.coins}</div>
      </div>
    `;
  }

  const mMeta = $("#mobile-hero-meta");
  if (mMeta) mMeta.textContent = `Lv.${lv.level} ${lv.title}`;
  const mStreak = $("#mobile-streak-pill");
  if (mStreak) mStreak.textContent = `🔥 ${state.streak.current}日`;
  const mCoin = $("#mobile-coin-pill");
  if (mCoin) mCoin.textContent = `🪙 ${state.rpg.coins}`;
}

function renderAll() {
  populateSubjectSelects();
  renderSidebarAndHeader();
  renderHome();
  renderFocusSide();
  renderPlanView();
  renderExamsView();
  renderCollectionView();
}

// ============================================================================
// VIEW 1: HOME
// ============================================================================

function getThisWeekStudiedMinutes() {
  const mon = getWeekStartKey(new Date(), 0);
  const sun = addDays(mon, 6);
  return state.studyLogs
    .filter((l) => l.date >= mon && l.date <= sun)
    .reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);
}

function getCurrentWeeklyBoss() {
  const mon = getWeekStartKey(new Date(), 0);
  const weekNum = Math.abs(Math.floor(parseDateKey(mon).getTime() / (7 * 86400000)));
  return { weekKey: mon, boss: WEEKLY_BOSSES[weekNum % WEEKLY_BOSSES.length] };
}

function renderHome() {
  const today = toDateKey();
  const dt = new Date();
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  $("#home-user-name").textContent = state.profile.name;
  $("#home-date-label").textContent = `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日（${weekdays[dt.getDay()]}）${state.profile.className ? `・${state.profile.className}` : ""}`;

  const todayMins = state.studyLogs
    .filter((l) => l.date === today)
    .reduce((sum, l) => sum + Number(l.minutes || 0), 0);

  $("#home-header-badges").innerHTML = `
    <span class="stat-pill stat-pill-green">⏱️ 今日 ${formatMinutes(todayMins)}</span>
    <span class="stat-pill">🧊 おやすみ券 ${state.rpg.freezeTickets}枚</span>
    <span class="stat-pill stat-pill-gold">🎟️ 召喚券 ${state.rpg.tickets}枚</span>
  `;

  // Hero Stage
  const lv = getLevelInfo(state.rpg.totalExp);
  const partner = getPartner();
  const quote = partner.quotes[partnerQuoteIndex % partner.quotes.length];
  const ownedCount = Object.keys(state.collection.owned).length;

  $("#home-hero-stage").innerHTML = `
    <div class="hero-stage-grid">
      <button type="button" id="partner-tap-btn" class="partner-avatar-btn" title="タップすると相棒が応援してくれるよ！">
        ${renderCompanionSVG(partner)}
      </button>
      <div>
        <div class="hero-speech-bubble">
          <span class="hero-speech-name">${esc(partner.name)}：</span>「${esc(quote)}」
        </div>
        <div class="hero-level-line">
          <span class="hero-level-badge">Lv.${lv.level} ${esc(lv.title)}</span>
          <span class="hero-xp-numbers">次のレベルまで あと ${lv.neededExp - lv.currentExp} EXP</span>
        </div>
        <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${lv.pct}%"></div></div>
      </div>
      <div class="hero-kpi-column">
        <div class="hero-kpi-box">
          <div class="hero-kpi-val">🔥 ${state.streak.current}日</div>
          <div class="hero-kpi-label">連続記録 (最高${state.streak.best})</div>
        </div>
        <div class="hero-kpi-box">
          <div class="hero-kpi-val">🪙 ${state.rpg.coins}</div>
          <div class="hero-kpi-label">スターコイン</div>
        </div>
        <div class="hero-kpi-box">
          <div class="hero-kpi-val">${ownedCount}/${COMPANIONS.length}</div>
          <div class="hero-kpi-label">相棒図鑑</div>
        </div>
      </div>
    </div>
  `;

  $("#partner-tap-btn")?.addEventListener("click", () => {
    partnerQuoteIndex += 1;
    renderHome();
  });

  // Daily Missions on Home
  const missions = state.dailyMissions;
  const doneCount = missions.filter((m) => m.doneDate === today).length;
  const pct = missions.length ? Math.round((doneCount / missions.length) * 100) : 0;
  const allDone = missions.length > 0 && doneCount === missions.length;
  const bonusClaimed = state.missionBonusClaimedDate === today;

  $("#home-mission-progress").innerHTML = `
    <div class="progress-row">
      <span>今日の達成：<strong>${doneCount} / ${missions.length}</strong>（${pct}%）</span>
      ${
        allDone && !bonusClaimed
          ? `<button type="button" id="btn-claim-mission-bonus" class="btn btn-amber btn-sm">🎁 全クリボーナスをもらう！</button>`
          : allDone && bonusClaimed
          ? `<span class="tag-soft">全クリボーナス獲得済み！</span>`
          : `<span>全クリで +40 EXP / +35 🪙</span>`
      }
    </div>
    <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
  `;

  $("#btn-claim-mission-bonus")?.addEventListener("click", () => {
    state.missionBonusClaimedDate = today;
    grantRewards({ exp: 40, coins: 35, reason: "デイリーミッション全クリボーナス！", recordStreak: true });
  });

  const missionListEl = $("#home-mission-list");
  if (missions.length === 0) {
    missionListEl.innerHTML = `<li class="empty-state">ミッションがまだありません。「＋ ミッション追加」から作ってみよう！</li>`;
  } else {
    missionListEl.innerHTML = missions.map((m) => renderMissionItemHTML(m, today, false)).join("");
    bindMissionListEvents(missionListEl);
  }

  // Forgetting Curve Review Quests
  const dueReviews = state.reviewQuests.filter((r) => !r.completed && r.dueDate <= today);
  $("#review-count-badge").textContent = `${dueReviews.length}件`;
  const reviewListEl = $("#home-review-list");
  if (dueReviews.length === 0) {
    const upcomingCount = state.reviewQuests.filter((r) => !r.completed && r.dueDate > today).length;
    reviewListEl.innerHTML = `
      <div class="empty-state">
        今日が復習タイミングのクエストはありません✨<br/>
        ${upcomingCount > 0 ? `（待機中の復習クエスト：${upcomingCount}件）` : "集中タイマーやログ記録で「復習登録」をONにすると、1/3/7/14日後に自動でここに出現します！"}
      </div>`;
  } else {
    reviewListEl.innerHTML = dueReviews
      .slice(0, 6)
      .map((r) => {
        const subj = getSubject(r.subjectId);
        const dayNum = FORGETTING_INTERVALS[r.stageIndex] || 14;
        return `
          <div class="review-item">
            <div>
              <div>
                <span class="review-stage-badge">${dayNum}日目の復習</span>
                <span class="subject-dot" style="background:${subj.color}"></span>
                <strong>${esc(subj.name)}</strong>
              </div>
              <div style="font-size:0.84rem;color:var(--ink-secondary);margin-top:3px;">${esc(r.topic || "ノート・問題の見直し")}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-complete-review="${esc(r.id)}">思い出した！</button>
          </div>`;
      })
      .join("");

    $$("[data-complete-review]", reviewListEl).forEach((btn) => {
      btn.addEventListener("click", () => completeReviewQuest(btn.dataset.completeReview));
    });
  }

  // Weekly Boss Card
  const { weekKey, boss } = getCurrentWeeklyBoss();
  const targetMins = Math.max(30, Number(state.goals.weeklyTargetMinutes) || 180);
  const studiedMins = getThisWeekStudiedMinutes();
  const remainingHp = Math.max(0, targetMins - studiedMins);
  const hpPct = Math.round((remainingHp / targetMins) * 100);
  const defeated = remainingHp === 0;
  const bossClaimed = !!state.rpg.bossRewardsClaimed[weekKey];

  $("#home-boss-card").innerHTML = `
    <div class="card-head">
      <div>
        <h2 class="card-title">⚔️ 今週のウィークリーボス</h2>
        <p class="card-sub">今週の目標時間（${formatMinutes(targetMins)}）を達成して撃破しよう！</p>
      </div>
    </div>
    <div class="boss-header">
      <div class="boss-art">${renderBossSVG(boss, defeated)}</div>
      <div>
        <div class="boss-name">${esc(boss.name)}</div>
        <p style="font-size:0.78rem;color:var(--ink-secondary);margin-top:2px;">${esc(boss.line)}</p>
      </div>
    </div>
    <div class="boss-hp-label">
      <span>残りHP：${remainingHp} / ${targetMins}（分）</span>
      <span>ダメージ済：${studiedMins}分</span>
    </div>
    <div class="bar-track"><div class="bar-fill bar-fill-coral" style="width:${hpPct}%"></div></div>
    ${
      defeated
        ? `<div class="boss-defeated-banner">
            <span>🎉 ボス撃破！今週の目標クリア！</span>
            ${
              bossClaimed
                ? `<span class="tag-soft">報酬受取済</span>`
                : `<button type="button" id="btn-claim-boss" class="btn btn-amber btn-sm">🎟️ 召喚券＆50🪙を受取</button>`
            }
          </div>`
        : `<p style="font-size:0.77rem;color:var(--ink-muted);margin-top:8px;">※ 目標時間は「週間計画＆目標」タブでいつでも変更できます。</p>`
    }
  `;

  $("#btn-claim-boss")?.addEventListener("click", () => {
    state.rpg.bossRewardsClaimed[weekKey] = true;
    grantRewards({ exp: 70, coins: 50, tickets: 1, reason: `ウィークリーボス「${boss.name}」撃破報酬！` });
  });

  // Today's Plan Blocks
  const todayPlans = sortPlansByTime(state.weeklyPlans.filter((p) => p.date === today));
  const todayPlanEl = $("#home-today-plan");
  if (todayPlans.length === 0) {
    todayPlanEl.innerHTML = `
      <div class="empty-state">
        今日の予定ブロックはまだありません。<br/>
        <button type="button" class="btn btn-soft btn-sm" style="margin-top:8px;" id="home-quick-plan-btn">＋ 今日の予定を1つ入れる</button>
      </div>`;
    $("#home-quick-plan-btn")?.addEventListener("click", () => openPlanModal(today));
  } else {
    todayPlanEl.innerHTML = todayPlans
      .map((p) => {
        const subj = getSubject(p.subjectId);
        return `
          <div class="plan-mini-item ${p.done ? "done" : ""}">
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.86rem;display:flex;align-items:center;flex-wrap:wrap;gap:2px;">
                <span class="subject-dot" style="background:${subj.color}"></span>
                <span>${esc(subj.name)}</span>
                <span style="font-size:0.74rem;color:var(--emerald-700);font-family:var(--font-num),var(--font-body);margin-left:6px;">🕒 ${esc(formatPlanTimeLabel(p))}（${p.minutes}分）</span>
              </div>
              <div style="font-size:0.82rem;color:var(--ink-secondary);margin-top:2px;">${esc(p.title)}</div>
            </div>
            <div style="display:flex;gap:5px;flex-shrink:0;">
              ${!p.done ? `<button type="button" class="btn btn-soft btn-sm" data-launch-plan="${esc(p.id)}">⏱️ 開始</button>` : ""}
              <button type="button" class="btn ${p.done ? "btn-ghost" : "btn-primary"} btn-sm" data-toggle-plan="${esc(p.id)}">${p.done ? "済" : "完了"}</button>
            </div>
          </div>`;
      })
      .join("");
    $$("[data-toggle-plan]", todayPlanEl).forEach((btn) =>
      btn.addEventListener("click", () => togglePlanDone(btn.dataset.togglePlan))
    );
    $$("[data-launch-plan]", todayPlanEl).forEach((btn) =>
      btn.addEventListener("click", () => launchPlanInTimer(btn.dataset.launchPlan))
    );
  }

  // Next Exam Countdown
  const upcomingExams = state.exams
    .filter((ex) => ex.date && ex.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const examCard = $("#home-exam-countdown-card");
  if (upcomingExams.length > 0) {
    const nextEx = upcomingExams[0];
    const daysLeft = diffDays(today, nextEx.date);
    const goalCount = Object.values(nextEx.scores || {}).filter((sc) => sc.target !== "" && sc.target != null).length;
    examCard.innerHTML = `
      <div class="card-head">
        <div>
          <h2 class="card-title">📝 次の定期考査カウントダウン</h2>
          <p class="card-sub">${esc(nextEx.name)}（${nextEx.date}）</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-goto="exams">考査ページ →</button>
      </div>
      <div class="exam-countdown-row">
        <div>
          <div class="countdown-days">あと ${daysLeft} 日</div>
          <div style="font-size:0.8rem;color:var(--ink-secondary);margin-top:4px;">目標点入力済み：${goalCount} / ${state.subjects.length} 科目</div>
        </div>
        <button type="button" class="btn btn-soft btn-sm" data-goto="exams">目標を確認する</button>
      </div>
    `;
  } else {
    examCard.innerHTML = `
      <div class="card-head">
        <div>
          <h2 class="card-title">📝 定期考査（年5回）</h2>
          <p class="card-sub">日程を入れるとここにカウントダウンが出ます</p>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.84rem;color:var(--ink-secondary);">数学α・β・英語など8科目の目標点をセットしよう！</span>
        <button type="button" class="btn btn-soft btn-sm" data-goto="exams">定期考査を開く →</button>
      </div>
    `;
  }
  $$("[data-goto]", examCard).forEach((b) => b.addEventListener("click", () => switchView(b.dataset.goto)));
}

function renderMissionItemHTML(m, today, showManageButtons) {
  const isDone = m.doneDate === today;
  const reward = DIFFICULTY_REWARDS[m.difficulty] || DIFFICULTY_REWARDS[1];
  const subj = getSubject(m.subjectId);
  return `
    <li class="mission-item ${isDone ? "done" : ""}">
      <button type="button" class="mission-check" data-toggle-mission="${esc(m.id)}" aria-label="${esc(m.title)}を完了切り替え">
        ${isDone ? "✓" : ""}
      </button>
      <div class="mission-main">
        <div class="mission-title">${esc(m.title)}</div>
        <div class="mission-meta">
          <span>${reward.label}</span>
          <span><span class="subject-dot" style="background:${subj.color}"></span>${esc(subj.name)}</span>
          <span class="mission-reward-tag">+${reward.exp} EXP / +${reward.coins} 🪙</span>
        </div>
      </div>
      ${
        showManageButtons
          ? `<div class="mission-actions">
              <button type="button" class="mini-action-btn" data-edit-mission="${esc(m.id)}">編集</button>
              <button type="button" class="mini-action-btn" data-del-mission="${esc(m.id)}">削除</button>
            </div>`
          : ""
      }
    </li>`;
}

function bindMissionListEvents(root) {
  $$("[data-toggle-mission]", root).forEach((btn) => {
    btn.addEventListener("click", () => toggleMission(btn.dataset.toggleMission));
  });
  $$("[data-edit-mission]", root).forEach((btn) => {
    btn.addEventListener("click", () => openMissionModal(btn.dataset.editMission));
  });
  $$("[data-del-mission]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dailyMissions = state.dailyMissions.filter((m) => m.id !== btn.dataset.delMission);
      persist();
      renderAll();
      showToast("ミッションを削除しました");
    });
  });
}

function toggleMission(missionId) {
  const m = state.dailyMissions.find((x) => x.id === missionId);
  if (!m) return;
  const today = toDateKey();
  if (m.doneDate === today) {
    m.doneDate = null;
    persist();
    renderAll();
  } else {
    m.doneDate = today;
    state.stats.missionsCompleted += 1;
    const reward = DIFFICULTY_REWARDS[m.difficulty] || DIFFICULTY_REWARDS[1];
    grantRewards({
      exp: reward.exp,
      coins: reward.coins,
      reason: `ミッション達成「${m.title}」`,
      recordStreak: true,
    });
  }
}

function completeReviewQuest(reviewId) {
  const q = state.reviewQuests.find((r) => r.id === reviewId);
  if (!q) return;
  const today = toDateKey();
  state.stats.reviewsCompleted += 1;
  const nextStage = q.stageIndex + 1;
  if (nextStage < FORGETTING_INTERVALS.length) {
    q.stageIndex = nextStage;
    const nextInterval = FORGETTING_INTERVALS[nextStage];
    q.dueDate = addDays(q.createdDate, nextInterval);
    if (q.dueDate <= today) q.dueDate = addDays(today, 2);
  } else {
    q.completed = true;
  }
  grantRewards({
    exp: 22,
    coins: 18,
    reason: q.completed ? "忘却曲線マスター！長期記憶へ定着！" : `復習クリア！次回は${FORGETTING_INTERVALS[q.stageIndex]}日後`,
    recordStreak: true,
  });
}

function scheduleForgettingCurve(subjectId, topic) {
  const today = toDateKey();
  state.reviewQuests.push({
    id: uid("rev"),
    subjectId,
    topic: topic || "学習内容のふりかえり",
    stageIndex: 0,
    createdDate: today,
    dueDate: addDays(today, FORGETTING_INTERVALS[0]), // +1 day
    completed: false,
  });
}

// ============================================================================
// VIEW 2: FOCUS TIMER (Pomodoro & Brain Science)
// ============================================================================

function selectTimerMode(modeId, reset = true) {
  if (timer.running) stopTimerInterval();
  timer.modeId = modeId;
  timer.phase = "focus";
  timer.accumulatedFocusMinutes = 0;
  const cfg = TIMER_MODES[modeId];
  timer.totalSeconds = cfg.focusMin * 60;
  if (reset) timer.remainingSeconds = timer.totalSeconds;
  $("#ignite-continue-box").classList.add("hidden");
  $("#break-tip-box").classList.add("hidden");
  updateTimerUI();
}

function startTimer() {
  if (timer.running) return;
  timer.running = true;
  timer.endAt = Date.now() + timer.remainingSeconds * 1000;
  $("#ignite-continue-box").classList.add("hidden");
  updateTimerUI();
  timer.intervalId = setInterval(tickTimer, 250);
}

function pauseTimer() {
  if (!timer.running) return;
  timer.remainingSeconds = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  stopTimerInterval();
  updateTimerUI();
}

function stopTimerInterval() {
  timer.running = false;
  timer.endAt = null;
  if (timer.intervalId) {
    clearInterval(timer.intervalId);
    timer.intervalId = null;
  }
}

function resetTimer() {
  stopTimerInterval();
  timer.phase = "focus";
  timer.accumulatedFocusMinutes = 0;
  timer.linkedPlanId = null;
  const cfg = TIMER_MODES[timer.modeId];
  timer.totalSeconds = cfg.focusMin * 60;
  timer.remainingSeconds = timer.totalSeconds;
  $("#ignite-continue-box").classList.add("hidden");
  $("#break-tip-box").classList.add("hidden");
  updateTimerUI();
}

function tickTimer() {
  if (!timer.running || !timer.endAt) return;
  const rem = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  if (rem !== timer.remainingSeconds) {
    timer.remainingSeconds = rem;
    updateTimerUI();
  }
  if (rem <= 0) {
    stopTimerInterval();
    handleTimerFinished();
  }
}

function handleTimerFinished() {
  playChime("complete");
  const cfg = TIMER_MODES[timer.modeId];

  if (timer.phase === "focus") {
    // Special flow for 2-min ignition mode!
    if (timer.modeId === "ignite") {
      timer.accumulatedFocusMinutes += cfg.focusMin;
      $("#ignite-continue-box").classList.remove("hidden");
      updateTimerUI();
      showToast("⚡ 2分スタート完了！作業興奮スイッチON！", "gold");
      return;
    }

    const totalMins = timer.accumulatedFocusMinutes + cfg.focusMin;
    timer.accumulatedFocusMinutes = 0;
    openSessionReflectionModal(totalMins, timer.modeId, cfg.breakMin > 0);
  } else {
    // Break finished
    showToast("☕ 休憩おわり！脳がリフレッシュされたよ！", "success");
    timer.phase = "focus";
    timer.totalSeconds = cfg.focusMin * 60;
    timer.remainingSeconds = timer.totalSeconds;
    $("#break-tip-box").classList.add("hidden");
    updateTimerUI();
  }
}

function startBreakPhase(breakMin) {
  timer.phase = "break";
  timer.totalSeconds = breakMin * 60;
  timer.remainingSeconds = timer.totalSeconds;
  const tip = BRAIN_BREAK_TIPS[Math.floor(Math.random() * BRAIN_BREAK_TIPS.length)];
  const tipBox = $("#break-tip-box");
  tipBox.innerHTML = `<strong>🧠 休憩中の脳科学アドバイス：${esc(tip.title)}</strong><p>${esc(tip.body)}</p>`;
  tipBox.classList.remove("hidden");
  startTimer();
}

function finishEarlyAndLog() {
  const elapsedSec = timer.totalSeconds - timer.remainingSeconds;
  const elapsedMins = Math.max(1, Math.round(elapsedSec / 60)) + timer.accumulatedFocusMinutes;
  stopTimerInterval();
  timer.accumulatedFocusMinutes = 0;
  openSessionReflectionModal(elapsedMins, timer.modeId, false);
}

function openSessionReflectionModal(minutes, modeId, offerBreak) {
  const subjectId = $("#focus-subject")?.value || state.subjects[0].id;
  const topic = ($("#focus-topic")?.value || "").trim();
  const subj = getSubject(subjectId);

  const cfg = TIMER_MODES[modeId] || TIMER_MODES.pomodoro;
  const exp = Math.max(12, Math.round(minutes * 1.8));
  const coins = Math.max(10, Math.round(minutes * 1.15));

  let selectedRating = 3;

  openModal(
    "🎉 集中おつかれさま！",
    `
    <form id="reflection-form" class="stack-md">
      <div style="background:var(--surface-tint-green);padding:12px 14px;border-radius:13px;">
        <div style="font-weight:800;font-size:1rem;color:var(--emerald-700);">
          ${esc(subj.name)}：${minutes}分クリア！
        </div>
        <div style="font-size:0.84rem;color:var(--ink-secondary);margin-top:2px;">
          獲得予定：<strong>+${exp} EXP / +${coins} 🪙</strong>（ボスに ${minutes} ダメージ！）
        </div>
      </div>

      <div class="form-group">
        <span class="form-label">今の集中度・達成感はどうだった？（メタ認知）</span>
        <div class="rating-group">
          <button type="button" class="rating-btn" data-rate="1">🌱 とりあえずやった</button>
          <button type="button" class="rating-btn" data-rate="2">👍 まあまあ集中</button>
          <button type="button" class="rating-btn active" data-rate="3">🔥 すごく集中！</button>
        </div>
      </div>

      <div class="form-group">
        <label for="ref-topic" class="form-label">やった内容</label>
        <input id="ref-topic" type="text" class="input-field" value="${esc(topic)}" placeholder="例：数学α 2次関数のワーク 3問" maxlength="60" />
      </div>

      <div class="form-group">
        <label for="ref-note" class="form-label">わかったこと・次の一手（ひとこと・任意）</label>
        <input id="ref-note" type="text" class="input-field" placeholder="例：平方完成の手順がつかめた！次は応用を1問やる" maxlength="80" />
      </div>

      <label class="checkbox-inline">
        <input type="checkbox" id="ref-add-review" checked />
        <span>忘却曲線（1/3/7/14日後）の復習クエストに登録する</span>
      </label>

      <div class="modal-actions">
        <button type="submit" class="btn btn-primary btn-full">記録して報酬をもらう！</button>
      </div>
    </form>
    `,
    (body) => {
      $$(".rating-btn", body).forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedRating = Number(btn.dataset.rate);
          $$(".rating-btn", body).forEach((b) => b.classList.toggle("active", b === btn));
        });
      });

      $("#reflection-form", body).addEventListener("submit", (e) => {
        e.preventDefault();
        const finalTopic = $("#ref-topic", body).value.trim() || "集中学習";
        const note = $("#ref-note", body).value.trim();
        const addReview = $("#ref-add-review", body).checked;

        logStudySession({
          subjectId,
          topic: finalTopic,
          minutes,
          mode: modeId,
          rating: selectedRating,
          reflection: note,
          addReview,
          exp,
          coins,
        });

        if (timer.linkedPlanId) {
          const pl = state.weeklyPlans.find((p) => p.id === timer.linkedPlanId);
          if (pl) pl.done = true;
          timer.linkedPlanId = null;
        }

        closeModal();
        if (offerBreak && cfg.breakMin > 0) {
          startBreakPhase(cfg.breakMin);
        } else {
          resetTimer();
        }
      });
    }
  );
}

function logStudySession({ subjectId, topic, minutes, mode, rating = 2, reflection = "", addReview = false, exp, coins }) {
  const today = toDateKey();
  state.studyLogs.unshift({
    id: uid("log"),
    date: today,
    timestamp: new Date().toISOString(),
    subjectId,
    topic,
    minutes,
    mode,
    rating,
    reflection,
  });
  state.stats.totalMinutes += minutes;
  if (addReview) {
    scheduleForgettingCurve(subjectId, topic);
  }
  const finalExp = exp ?? Math.max(10, Math.round(minutes * 1.6));
  const finalCoins = coins ?? Math.max(8, Math.round(minutes * 1.0));
  grantRewards({
    exp: finalExp,
    coins: finalCoins,
    reason: `${getSubject(subjectId).name} ${minutes}分を記録！`,
    recordStreak: true,
  });
}

function updateTimerUI() {
  const cfg = TIMER_MODES[timer.modeId];
  $$(".mode-pill").forEach((b) => b.classList.toggle("active", b.dataset.mode === timer.modeId));

  const mins = Math.floor(timer.remainingSeconds / 60);
  const secs = timer.remainingSeconds % 60;
  $("#timer-display").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const phaseEl = $("#timer-phase-label");
  const ringEl = $("#timer-ring-progress");
  ringEl.classList.remove("break-mode", "ignite-mode");

  if (timer.phase === "break") {
    phaseEl.textContent = "☕ 脳の整理タイム（休憩）";
    ringEl.classList.add("break-mode");
  } else if (timer.modeId === "ignite") {
    phaseEl.textContent = "⚡ 2分作業興奮モード";
    ringEl.classList.add("ignite-mode");
  } else {
    phaseEl.textContent = `🔥 集中タイム（${cfg.label}）`;
  }

  const ratio = timer.totalSeconds > 0 ? timer.remainingSeconds / timer.totalSeconds : 0;
  ringEl.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  ringEl.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - ratio)}`;

  $("#timer-reward-preview").textContent =
    timer.phase === "break"
      ? "スマホを見ずに目を閉じよう（DMN活性化）"
      : `完了で +${cfg.exp} EXP / +${cfg.coins} 🪙`;

  $("#timer-start-btn").classList.toggle("hidden", timer.running);
  $("#timer-start-btn").textContent =
    timer.remainingSeconds < timer.totalSeconds && timer.remainingSeconds > 0 ? "再開する" : "スタート";
  $("#timer-pause-btn").classList.toggle("hidden", !timer.running);

  const canFinishEarly =
    timer.phase === "focus" &&
    timer.remainingSeconds < timer.totalSeconds &&
    timer.totalSeconds - timer.remainingSeconds >= 60;
  $("#timer-finish-early-btn").classList.toggle("hidden", !canFinishEarly);

  // Partner cheer
  const partner = getPartner();
  const msg = timer.running
    ? timer.phase === "break"
      ? `${partner.name}「おつかれさま！今は目を閉じるか水を飲んで、脳に記憶を整理させよう！」`
      : `${partner.name}「いい集中だね！終わるまでそばで見守ってるよ！」`
    : `${partner.name}「${cfg.desc}」`;
  $("#timer-partner-cheer").innerHTML = `${renderCompanionSVG(partner)}<span>${esc(msg)}</span>`;
}

function renderFocusSide() {
  $("#timer-sound-toggle").checked = !!state.profile.soundEnabled;
  updateTimerUI();

  const today = toDateKey();
  const todayLogs = state.studyLogs.filter((l) => l.date === today);
  const sumMins = todayLogs.reduce((s, l) => s + Number(l.minutes || 0), 0);
  $("#today-log-summary").textContent = `合計 ${formatMinutes(sumMins)}（${todayLogs.length}件）`;

  const listEl = $("#today-study-logs");
  if (todayLogs.length === 0) {
    listEl.innerHTML = `<li class="empty-state">今日はまだ記録がありません。まずは2分スタートから！</li>`;
  } else {
    listEl.innerHTML = todayLogs
      .map((l) => {
        const subj = getSubject(l.subjectId);
        return `
          <li class="study-log-item">
            <div style="min-width:0;">
              <div style="font-weight:700;display:flex;align-items:center;">
                <span class="subject-dot" style="background:${subj.color}"></span>
                <span>${esc(subj.name)}</span>
                <span style="margin-left:6px;font-weight:500;color:var(--ink-secondary);">${esc(l.topic)}</span>
              </div>
              ${l.reflection ? `<div style="font-size:0.75rem;color:var(--ink-muted);margin-top:2px;">📝 ${esc(l.reflection)}</div>` : ""}
            </div>
            <strong style="font-family:var(--font-num);color:var(--emerald-700);flex-shrink:0;">${l.minutes}分</strong>
          </li>`;
      })
      .join("");
  }
}

// ============================================================================
// VIEW 3: WEEKLY PLAN & GOALS
// ============================================================================

function renderPlanView() {
  // Goals
  const termInput = $("#goal-term");
  const weekInput = $("#goal-week");
  const rangeInput = $("#goal-weekly-minutes");
  if (document.activeElement !== termInput) termInput.value = state.goals.termGoal || "";
  if (document.activeElement !== weekInput) weekInput.value = state.goals.weekGoal || "";
  rangeInput.value = state.goals.weeklyTargetMinutes || 180;
  $("#goal-weekly-minutes-label").textContent = `${formatMinutes(rangeInput.value)}（${rangeInput.value}分）`;

  // If-Then Rules
  const ifThenEl = $("#ifthen-list");
  if (state.ifThenRules.length === 0) {
    ifThenEl.innerHTML = `<div class="empty-state">「もし帰宅したら → 2分だけ机に座る」など、きっかけと行動をセットにしてみよう！</div>`;
  } else {
    ifThenEl.innerHTML = state.ifThenRules
      .map(
        (r) => `
        <div class="ifthen-item">
          <div class="ifthen-formula">
            <span>もし <strong>${esc(r.trigger)}</strong>、</span><br/>
            <span>そのとき <strong>${esc(r.action)}</strong></span>
          </div>
          <button type="button" class="mini-action-btn" data-del-ifthen="${esc(r.id)}">削除</button>
        </div>`
      )
      .join("");
    $$("[data-del-ifthen]", ifThenEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ifThenRules = state.ifThenRules.filter((x) => x.id !== btn.dataset.delIfthen);
        persist();
        renderPlanView();
      });
    });
  }

  // Weekly Grid (Mon - Sun)
  const monKey = getWeekStartKey(new Date(), weekOffset);
  const sunKey = addDays(monKey, 6);
  const monDt = parseDateKey(monKey);
  const sunDt = parseDateKey(sunKey);
  const today = toDateKey();

  const weekLabelPrefix = weekOffset === 0 ? "今週：" : weekOffset === 1 ? "来週：" : weekOffset === -1 ? "先週：" : "";
  $("#week-range-label").textContent = `${weekLabelPrefix}${monDt.getMonth() + 1}/${monDt.getDate()}（月）〜 ${sunDt.getMonth() + 1}/${sunDt.getDate()}（日）`;

  const dayNames = ["月", "火", "水", "木", "金", "土", "日"];
  let totalPlanned = 0;
  let totalDone = 0;

  const colsHtml = Array.from({ length: 7 }, (_, i) => {
    const dKey = addDays(monKey, i);
    const dt = parseDateKey(dKey);
    const isToday = dKey === today;
    const blocks = sortPlansByTime(state.weeklyPlans.filter((p) => p.date === dKey));
    const dayMins = blocks.reduce((s, b) => s + Number(b.minutes || 0), 0);
    const dayDoneMins = blocks.filter((b) => b.done).reduce((s, b) => s + Number(b.minutes || 0), 0);
    totalPlanned += dayMins;
    totalDone += dayDoneMins;

    const blocksHtml =
      blocks.length === 0
        ? `<div style="font-size:0.74rem;color:var(--ink-muted);text-align:center;padding:16px 4px;">予定なし</div>`
        : blocks
            .map((b) => {
              const subj = getSubject(b.subjectId);
              return `
                <div class="plan-block ${b.done ? "done" : ""}">
                  <div class="plan-block-slot">🕒 ${esc(formatPlanTimeLabel(b))}</div>
                  <div class="plan-block-top">
                    <span class="plan-block-subject">
                      <span class="subject-dot" style="background:${subj.color}"></span>${esc(subj.name)}
                    </span>
                    <span class="plan-block-mins">${b.minutes}分</span>
                  </div>
                  <div class="plan-block-title">${esc(b.title)}</div>
                  <div class="plan-block-actions">
                    <button type="button" class="mini-action-btn" data-toggle-plan="${esc(b.id)}">${b.done ? "✓済" : "完了"}</button>
                    <div style="display:flex;gap:3px;">
                      <button type="button" class="mini-action-btn" data-edit-plan="${esc(b.id)}" title="時間・内容を編集">✎</button>
                      ${!b.done ? `<button type="button" class="mini-action-btn" data-launch-plan="${esc(b.id)}" title="タイマーで開始">⏱️</button>` : ""}
                      <button type="button" class="mini-action-btn" data-del-plan="${esc(b.id)}" title="削除">✕</button>
                    </div>
                  </div>
                </div>`;
            })
            .join("");

    return `
      <div class="day-column ${isToday ? "is-today" : ""}">
        <div class="day-col-head">
          <div>
            <span class="day-col-label">${dayNames[i]}</span>
            <span class="day-col-date">${dt.getMonth() + 1}/${dt.getDate()}</span>
          </div>
          <button type="button" class="day-col-add" data-add-day="${dKey}" title="${dt.getMonth() + 1}/${dt.getDate()}に予定追加">＋</button>
        </div>
        <div class="day-blocks">${blocksHtml}</div>
        <div class="day-col-foot">予定 ${dayMins}分</div>
      </div>`;
  }).join("");

  $("#week-summary-pill").textContent = `この週の計画：${formatMinutes(totalPlanned)}（実行済 ${formatMinutes(totalDone)}）`;
  const weekGrid = $("#week-grid");
  weekGrid.innerHTML = colsHtml;

  $$("[data-add-day]", weekGrid).forEach((btn) =>
    btn.addEventListener("click", () => openPlanModal(btn.dataset.addDay))
  );
  $$("[data-edit-plan]", weekGrid).forEach((btn) => {
    const target = state.weeklyPlans.find((p) => p.id === btn.dataset.editPlan);
    btn.addEventListener("click", () => openPlanModal(target?.date || toDateKey(), btn.dataset.editPlan));
  });
  $$("[data-toggle-plan]", weekGrid).forEach((btn) =>
    btn.addEventListener("click", () => togglePlanDone(btn.dataset.togglePlan))
  );
  $$("[data-launch-plan]", weekGrid).forEach((btn) =>
    btn.addEventListener("click", () => launchPlanInTimer(btn.dataset.launchPlan))
  );
  $$("[data-del-plan]", weekGrid).forEach((btn) =>
    btn.addEventListener("click", () => {
      state.weeklyPlans = state.weeklyPlans.filter((p) => p.id !== btn.dataset.delPlan);
      persist();
      renderAll();
    })
  );

  // Daily Missions Manager List
  const planMissionList = $("#plan-mission-list");
  if (state.dailyMissions.length === 0) {
    planMissionList.innerHTML = `<li class="empty-state">まだミッションがありません。「＋ 新しく作る」か「おすすめから追加」で追加しよう！</li>`;
  } else {
    planMissionList.innerHTML = state.dailyMissions.map((m) => renderMissionItemHTML(m, today, true)).join("");
    bindMissionListEvents(planMissionList);
  }
}

function timeToMinutes(timeStr) {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(totalMins) {
  const clamped = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h = String(Math.floor(clamped / 60)).padStart(2, "0");
  const m = String(clamped % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function deriveSlotFromTime(startTime) {
  const mins = timeToMinutes(startTime);
  if (mins === null) return "時間指定なし";
  if (mins < 11 * 60) return "朝";
  if (mins < 15 * 60) return "昼";
  if (mins < 19 * 60) return "放課後";
  return "夜";
}

function formatPlanTimeLabel(plan) {
  if (plan.startTime) {
    const end = plan.endTime || minutesToTime(timeToMinutes(plan.startTime) + (Number(plan.minutes) || 15));
    return `${plan.startTime}–${end}`;
  }
  return plan.slot || "時間指定なし";
}

function sortPlansByTime(plans) {
  return [...plans].sort((a, b) => {
    const am = timeToMinutes(a.startTime);
    const bm = timeToMinutes(b.startTime);
    if (am !== null && bm !== null) return am - bm;
    if (am !== null) return -1;
    if (bm !== null) return 1;
    return 0;
  });
}

function togglePlanDone(planId) {
  const pl = state.weeklyPlans.find((p) => p.id === planId);
  if (!pl) return;
  pl.done = !pl.done;
  if (pl.done) {
    grantRewards({ exp: 18, coins: 14, reason: `計画クリア「${pl.title}」`, recordStreak: true });
  } else {
    persist();
    renderAll();
  }
}

function launchPlanInTimer(planId) {
  const pl = state.weeklyPlans.find((p) => p.id === planId);
  if (!pl) return;
  switchView("focus");
  const modeId = pl.minutes <= 5 ? "ignite" : pl.minutes <= 15 ? "light" : pl.minutes >= 45 ? "deep" : "pomodoro";
  selectTimerMode(modeId, true);
  timer.linkedPlanId = pl.id;
  $("#focus-subject").value = pl.subjectId;
  $("#focus-topic").value = pl.title;
  showToast(`「${pl.title}」をタイマーにセットしたよ！スタートを押そう！`, "success");
}

function openPlanModal(defaultDate, editPlanId = null) {
  const existing = editPlanId ? state.weeklyPlans.find((p) => p.id === editPlanId) : null;
  const initDate = existing?.date || defaultDate || toDateKey();
  const initMinutes = existing?.minutes || 25;
  const initStart = existing ? (existing.startTime || "") : "17:00";
  const initEnd = existing
    ? (existing.endTime || (existing.startTime ? minutesToTime(timeToMinutes(existing.startTime) + initMinutes) : ""))
    : minutesToTime(timeToMinutes("17:00") + initMinutes);

  const subjectOptions = state.subjects
    .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
    .join("");

  openModal(
    existing ? "✏️ 勉強予定ブロックを編集" : "📅 勉強予定ブロックを追加",
    `
    <form id="plan-add-form" class="stack-md">
      <div class="form-row-2">
        <div class="form-group">
          <label for="pl-date" class="form-label">日付</label>
          <input id="pl-date" type="date" class="input-field" value="${esc(initDate)}" required />
        </div>
        <div class="form-group">
          <label for="pl-minutes" class="form-label">予定分数（小さくてもOK！）</label>
          <div class="input-unit-wrap">
            <input id="pl-minutes" type="number" class="input-field" min="2" max="240" value="${initMinutes}" required />
            <span class="input-unit">分</span>
          </div>
        </div>
      </div>
      <div class="form-group">
        <span class="form-label">時間指定（開始・終了時刻は分数と自動連動）</span>
        <div class="form-row-2">
          <div class="form-group">
            <label for="pl-start-time" class="form-label" style="font-size:0.75rem;color:var(--ink-muted);">開始時刻</label>
            <input id="pl-start-time" type="time" class="input-field" value="${esc(initStart)}" />
          </div>
          <div class="form-group">
            <label for="pl-end-time" class="form-label" style="font-size:0.75rem;color:var(--ink-muted);">終了時刻</label>
            <input id="pl-end-time" type="time" class="input-field" value="${esc(initEnd)}" />
          </div>
        </div>
        <div class="time-preset-row" style="margin-top:6px;">
          <button type="button" class="time-preset-chip" data-time-preset="07:00">🌅 07:00 朝</button>
          <button type="button" class="time-preset-chip" data-time-preset="16:30">🏫 16:30 放課後</button>
          <button type="button" class="time-preset-chip" data-time-preset="19:00">🌆 19:00 夕方</button>
          <button type="button" class="time-preset-chip" data-time-preset="21:00">🌙 21:00 夜</button>
          <button type="button" class="time-preset-chip" data-time-preset="">指定なし</button>
        </div>
      </div>
      <div class="form-group">
        <label for="pl-subject" class="form-label">科目</label>
        <select id="pl-subject" class="select-field">${subjectOptions}</select>
      </div>
      <div class="form-group">
        <label for="pl-title" class="form-label">やること（具体的に書くと行動しやすい！）</label>
        <input id="pl-title" type="text" class="input-field" value="${esc(existing?.title || "")}" placeholder="例：英単語 10個読む / 数学α ワークP.12の2問だけ" maxlength="60" required />
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="pl-cancel">キャンセル</button>
        <button type="submit" class="btn btn-primary">${existing ? "変更を保存" : "スケジュールに追加"}</button>
      </div>
    </form>
    `,
    (body) => {
      if (existing) {
        $("#pl-subject", body).value = existing.subjectId;
      }

      const startIn = $("#pl-start-time", body);
      const endIn = $("#pl-end-time", body);
      const minsIn = $("#pl-minutes", body);

      const syncEndFromStartAndMins = () => {
        const sm = timeToMinutes(startIn.value);
        const dur = Math.max(2, Number(minsIn.value) || 15);
        if (sm !== null) {
          endIn.value = minutesToTime(sm + dur);
        } else {
          endIn.value = "";
        }
      };

      startIn.addEventListener("input", syncEndFromStartAndMins);
      minsIn.addEventListener("input", () => {
        if (startIn.value) syncEndFromStartAndMins();
      });

      endIn.addEventListener("input", () => {
        const sm = timeToMinutes(startIn.value);
        const em = timeToMinutes(endIn.value);
        if (sm !== null && em !== null) {
          const diff = em - sm;
          if (diff >= 2 && diff <= 240) {
            minsIn.value = String(diff);
          }
        }
      });

      $$("[data-time-preset]", body).forEach((chip) => {
        chip.addEventListener("click", () => {
          startIn.value = chip.dataset.timePreset;
          syncEndFromStartAndMins();
        });
      });

      $("#pl-cancel", body).addEventListener("click", closeModal);
      $("#plan-add-form", body).addEventListener("submit", (e) => {
        e.preventDefault();
        const startTime = startIn.value || "";
        const minutes = Math.max(2, Math.min(240, Number(minsIn.value) || 15));
        const endTime = startTime
          ? (endIn.value || minutesToTime(timeToMinutes(startTime) + minutes))
          : "";
        const slot = deriveSlotFromTime(startTime);

        const payload = {
          date: $("#pl-date", body).value,
          startTime,
          endTime,
          slot,
          subjectId: $("#pl-subject", body).value,
          minutes,
          title: $("#pl-title", body).value.trim(),
        };

        if (existing) {
          Object.assign(existing, payload);
        } else {
          state.weeklyPlans.push({
            id: uid("pln"),
            ...payload,
            done: false,
          });
        }
        checkAchievements();
        persist();
        closeModal();
        renderAll();
        showToast(existing ? "予定を更新しました！" : "1週間スケジュールに追加しました！", "success");
      });
    }
  );
}

function autoSuggestWeekPlan() {
  const monKey = getWeekStartKey(new Date(), weekOffset);
  const style = state.profile.style || "gentle";
  const mins = style === "gentle" ? 10 : style === "steady" ? 25 : 40;
  const templates = [
    { offset: 0, startTime: "17:00", subjectId: "english", title: "英単語・音読ミニセット" },
    { offset: 1, startTime: "17:00", subjectId: "math_a", title: "数学α ワーク例題2〜3問" },
    { offset: 2, startTime: "20:30", subjectId: "sci_1", title: "理科1 重要語句チェック" },
    { offset: 3, startTime: "17:00", subjectId: "math_b", title: "数学β 授業の解き直し" },
    { offset: 4, startTime: "20:30", subjectId: "classic_jp", title: "古典・現代文 ノート見直し" },
    { offset: 5, startTime: "09:30", subjectId: "social", title: "社会 一問一答チャレンジ" },
  ];
  let added = 0;
  templates.forEach((tpl) => {
    const dKey = addDays(monKey, tpl.offset);
    const hasAny = state.weeklyPlans.some((p) => p.date === dKey);
    if (!hasAny) {
      const validSubj = state.subjects.some((s) => s.id === tpl.subjectId) ? tpl.subjectId : state.subjects[0].id;
      const endTime = minutesToTime(timeToMinutes(tpl.startTime) + mins);
      state.weeklyPlans.push({
        id: uid("pln"),
        date: dKey,
        startTime: tpl.startTime,
        endTime,
        slot: deriveSlotFromTime(tpl.startTime),
        subjectId: validSubj,
        title: tpl.title,
        minutes: mins,
        done: false,
      });
      added += 1;
    }
  });
  if (added === 0) {
    showToast("この週にはすでに予定が入っています！");
  } else {
    checkAchievements();
    persist();
    renderAll();
    showToast(`🪄 無理のない予定（1回${mins}分）を${added}日分提案したよ！`, "success");
  }
}

function openIfThenModal() {
  const presetHtml = IF_THEN_PRESETS.map(
    (p, idx) =>
      `<button type="button" class="btn btn-soft btn-sm" data-preset-ift="${idx}" style="white-space:normal;text-align:left;">もし「${esc(p.trigger)}」→「${esc(p.action)}」</button>`
  ).join("");

  openModal(
    "⚡ If-Then 習慣ルールを追加",
    `
    <form id="ift-form" class="stack-md">
      <p style="font-size:0.84rem;color:var(--ink-secondary);">
        脳科学で実証された習慣化テクニック！<strong>「いつ・何の直後にやるか」</strong>を決めておくと、迷わず始められます。
      </p>
      <div class="form-group">
        <label for="ift-trigger" class="form-label">もし（きっかけ・時間・行動）</label>
        <input id="ift-trigger" type="text" class="input-field" placeholder="例：学校から帰って手を洗ったら" maxlength="50" required />
      </div>
      <div class="form-group">
        <label for="ift-action" class="form-label">そのとき（2分〜10分でできる小さな行動）</label>
        <input id="ift-action" type="text" class="input-field" placeholder="例：英単語帳を開いて2分スタートを押す" maxlength="50" required />
      </div>
      <div class="form-group">
        <span class="form-label">おすすめテンプレート（タップで入力）</span>
        <div class="stack-sm">${presetHtml}</div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="ift-cancel">キャンセル</button>
        <button type="submit" class="btn btn-primary">ルールを登録</button>
      </div>
    </form>
    `,
    (body) => {
      $$("[data-preset-ift]", body).forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = IF_THEN_PRESETS[Number(btn.dataset.presetIft)];
          $("#ift-trigger", body).value = p.trigger;
          $("#ift-action", body).value = p.action;
        });
      });
      $("#ift-cancel", body).addEventListener("click", closeModal);
      $("#ift-form", body).addEventListener("submit", (e) => {
        e.preventDefault();
        state.ifThenRules.push({
          id: uid("ift"),
          trigger: $("#ift-trigger", body).value.trim(),
          action: $("#ift-action", body).value.trim(),
        });
        checkAchievements();
        persist();
        closeModal();
        renderAll();
        showToast("⚡ If-Thenルールを追加しました！", "success");
      });
    }
  );
}

function openMissionModal(editId = null) {
  const existing = editId ? state.dailyMissions.find((m) => m.id === editId) : null;
  const subjectOptions = `<option value="all">全科目・習慣</option>` +
    state.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");

  openModal(
    existing ? "✏️ デイリーミッションを編集" : "✨ デイリーミッションを作成",
    `
    <form id="mission-form" class="stack-md">
      <div class="form-group">
        <label for="mis-title" class="form-label">ミッション内容（毎日やりたい小さな行動）</label>
        <input id="mis-title" type="text" class="input-field" value="${esc(existing?.title || "")}" placeholder="例：英単語を10個声に出す / 2分だけ机に座る" maxlength="60" required />
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label for="mis-diff" class="form-label">難易度＆報酬</label>
          <select id="mis-diff" class="select-field">
            <option value="1">★ミニ (+15 EXP / +12 🪙)</option>
            <option value="2">★★ふつう (+28 EXP / +22 🪙)</option>
            <option value="3">★★★チャレンジ (+48 EXP / +38 🪙)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="mis-subj" class="form-label">関連科目</label>
          <select id="mis-subj" class="select-field">${subjectOptions}</select>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="mis-cancel">キャンセル</button>
        <button type="submit" class="btn btn-primary">${existing ? "保存する" : "ミッションを追加"}</button>
      </div>
    </form>
    `,
    (body) => {
      if (existing) {
        $("#mis-diff", body).value = String(existing.difficulty);
        $("#mis-subj", body).value = existing.subjectId || "all";
      }
      $("#mis-cancel", body).addEventListener("click", closeModal);
      $("#mission-form", body).addEventListener("submit", (e) => {
        e.preventDefault();
        const title = $("#mis-title", body).value.trim();
        const difficulty = Number($("#mis-diff", body).value) || 1;
        const subjectId = $("#mis-subj", body).value;
        if (existing) {
          existing.title = title;
          existing.difficulty = difficulty;
          existing.subjectId = subjectId;
        } else {
          state.dailyMissions.push({
            id: uid("mis"),
            title,
            difficulty,
            subjectId,
            doneDate: null,
          });
        }
        persist();
        closeModal();
        renderAll();
        showToast(existing ? "ミッションを更新しました" : "新しいデイリーミッションを追加したよ！", "success");
      });
    }
  );
}

function openMissionPresetsModal() {
  const html = MISSION_PRESETS.map((p, idx) => {
    const rw = DIFFICULTY_REWARDS[p.difficulty];
    return `
      <div class="mission-item" style="justify-content:space-between;">
        <div>
          <div style="font-weight:700;font-size:0.88rem;">${esc(p.title)}</div>
          <div style="font-size:0.74rem;color:var(--ink-muted);">${rw.label}・+${rw.exp} EXP / +${rw.coins} 🪙</div>
        </div>
        <button type="button" class="btn btn-soft btn-sm" data-add-preset="${idx}">追加</button>
      </div>`;
  }).join("");

  openModal("💡 おすすめデイリーミッション", `<div class="stack-sm">${html}</div>`, (body) => {
    $$("[data-add-preset]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = MISSION_PRESETS[Number(btn.dataset.addPreset)];
        state.dailyMissions.push({
          id: uid("mis"),
          title: p.title,
          difficulty: p.difficulty,
          subjectId: p.subjectId,
          doneDate: null,
        });
        btn.textContent = "追加済 ✓";
        btn.disabled = true;
        persist();
        renderAll();
      });
    });
  });
}

// ============================================================================
// VIEW 4: REGULAR EXAMS (5 Exams + 8 Default Subjects)
// ============================================================================

function getActiveExam() {
  return state.exams.find((e) => e.id === activeExamId) || state.exams[0];
}

function buildExamDiffHTML(sc) {
  const t = sc?.target !== "" && sc?.target != null ? Number(sc.target) : null;
  const a = sc?.actual !== "" && sc?.actual != null ? Number(sc.actual) : null;
  if (t !== null && a !== null) {
    const diff = a - t;
    if (diff >= 0) return `<span class="diff-badge pass">達成! +${diff}</span>`;
    if (diff >= -5) return `<span class="diff-badge close">あと${Math.abs(diff)}点</span>`;
    return `<span class="diff-badge miss">${diff}点</span>`;
  }
  return `<span class="diff-badge pending">未判定</span>`;
}

function renderExamTabsAndSummary(exam) {
  // 5 Exam Tabs
  const tabsEl = $("#exam-tabs");
  tabsEl.innerHTML = state.exams
    .map((ex, idx) => {
      const actuals = state.subjects
        .map((s) => ex.scores?.[s.id]?.actual)
        .filter((v) => v !== "" && v != null);
      const avg = actuals.length ? (actuals.reduce((a, b) => a + Number(b), 0) / actuals.length).toFixed(1) : null;
      return `
        <button type="button" class="exam-tab ${ex.id === exam.id ? "active" : ""}" data-exam-id="${esc(ex.id)}" role="tab">
          <span>第${idx + 1}回：${esc(ex.name)}</span>
          <small>${avg !== null ? `平均 ${avg}点` : ex.date ? ex.date : "未入力"}</small>
        </button>`;
    })
    .join("");

  $$("[data-exam-id]", tabsEl).forEach((btn) => {
    btn.addEventListener("click", () => {
      activeExamId = btn.dataset.examId;
      renderExamsView();
    });
  });

  // KPI Calculation
  let targetSum = 0, targetCnt = 0;
  let actualSum = 0, actualCnt = 0;
  let achievedCnt = 0, comparableCnt = 0;

  state.subjects.forEach((s) => {
    const sc = exam.scores?.[s.id] || {};
    const t = sc.target !== "" && sc.target != null ? Number(sc.target) : null;
    const a = sc.actual !== "" && sc.actual != null ? Number(sc.actual) : null;
    if (t !== null) { targetSum += t; targetCnt += 1; }
    if (a !== null) { actualSum += a; actualCnt += 1; }
    if (t !== null && a !== null) {
      comparableCnt += 1;
      if (a >= t) achievedCnt += 1;
    }
  });

  const targetAvg = targetCnt ? (targetSum / targetCnt).toFixed(1) : "—";
  const actualAvg = actualCnt ? (actualSum / actualCnt).toFixed(1) : "—";

  $("#exam-kpi-summary").innerHTML = `
    <div class="exam-kpi-grid">
      <div class="exam-kpi-tile">
        <div class="exam-kpi-tile-label">目標 合計 / 平均</div>
        <div class="exam-kpi-tile-value">${targetCnt ? targetSum : "—"}</div>
        <div class="exam-kpi-tile-sub">平均 ${targetAvg} 点（${targetCnt}科目）</div>
      </div>
      <div class="exam-kpi-tile">
        <div class="exam-kpi-tile-label">結果 合計 / 平均</div>
        <div class="exam-kpi-tile-value">${actualCnt ? actualSum : "—"}</div>
        <div class="exam-kpi-tile-sub">平均 ${actualAvg} 点（${actualCnt}科目）</div>
      </div>
      <div class="exam-kpi-tile">
        <div class="exam-kpi-tile-label">目標達成科目</div>
        <div class="exam-kpi-tile-value">${comparableCnt ? `${achievedCnt}/${comparableCnt}` : "—"}</div>
        <div class="exam-kpi-tile-sub">${comparableCnt && achievedCnt === comparableCnt ? "🎉 パーフェクト！" : "目標点クリア数"}</div>
      </div>
      <div class="exam-kpi-tile">
        <div class="exam-kpi-tile-label">目標との差（平均）</div>
        <div class="exam-kpi-tile-value">${
          targetCnt && actualCnt
            ? `${Number(actualAvg) - Number(targetAvg) >= 0 ? "+" : ""}${(Number(actualAvg) - Number(targetAvg)).toFixed(1)}`
            : "—"
        }</div>
        <div class="exam-kpi-tile-sub">年5回の成長を記録中</div>
      </div>
    </div>
  `;

  // Exam reward claim button
  const rewardBtn = $("#btn-claim-exam-reward");
  if (!exam.rewardClaimed && actualCnt >= 3) {
    rewardBtn.classList.remove("hidden");
  } else {
    rewardBtn.classList.add("hidden");
  }

  // Render Charts
  $("#exam-trend-chart").innerHTML = renderExamTrendChart(state.exams, examChartSubjectFilter, state.subjects);
  $("#exam-bar-chart").innerHTML = renderExamBarChart(exam, state.subjects);
}

function renderExamsView() {
  const exam = getActiveExam();
  if (!exam) return;

  // Metadata fields
  const nameIn = $("#exam-name-input");
  const dateIn = $("#exam-date-input");
  const refIn = $("#exam-reflection-input");
  if (document.activeElement !== nameIn) nameIn.value = exam.name || "";
  if (document.activeElement !== dateIn) dateIn.value = exam.date || "";
  if (document.activeElement !== refIn) refIn.value = exam.reflection || "";

  // Chart Filter Dropdown
  const filterEl = $("#exam-chart-subject-filter");
  filterEl.innerHTML =
    `<option value="AVG">全科目平均</option>` +
    state.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
  if (examChartSubjectFilter !== "AVG" && !state.subjects.some((s) => s.id === examChartSubjectFilter)) {
    examChartSubjectFilter = "AVG";
  }
  filterEl.value = examChartSubjectFilter;

  renderExamTabsAndSummary(exam);

  // Subjects Input Rows
  const container = $("#exam-subjects-container");
  const headerRow = `
    <div class="exam-subject-header">
      <span>科目</span>
      <span style="text-align:center;">目標点</span>
      <span style="text-align:center;">結果（得点）</span>
      <span style="text-align:center;">平均点(任意)</span>
      <span style="text-align:center;">目標との差</span>
      <span>範囲・対策・振り返りメモ</span>
    </div>`;

  const rowsHtml = state.subjects
    .map((s) => {
      const sc = exam.scores?.[s.id] || { target: "", actual: "", avg: "", note: "" };
      return `
        <div class="exam-subject-row" data-subj-row="${esc(s.id)}">
          <div class="exam-subj-label">
            <span class="subject-dot" style="background:${s.color}"></span>
            <span>${esc(s.name)}</span>
          </div>
          <input type="number" class="score-input" min="0" max="100" placeholder="目標" value="${sc.target ?? ""}" data-score-field="target" data-subj="${esc(s.id)}" aria-label="${esc(s.name)}の目標点" />
          <input type="number" class="score-input" min="0" max="100" placeholder="結果" value="${sc.actual ?? ""}" data-score-field="actual" data-subj="${esc(s.id)}" aria-label="${esc(s.name)}の結果" />
          <input type="number" class="score-input" min="0" max="100" step="0.1" placeholder="平均" value="${sc.avg ?? ""}" data-score-field="avg" data-subj="${esc(s.id)}" aria-label="${esc(s.name)}の平均点" />
          <div style="text-align:center;" data-diff-cell="${esc(s.id)}">${buildExamDiffHTML(sc)}</div>
          <input type="text" class="input-field exam-note-input" placeholder="範囲や振り返り（例：ワーク2周する）" value="${esc(sc.note || "")}" data-score-field="note" data-subj="${esc(s.id)}" maxlength="80" aria-label="${esc(s.name)}のメモ" />
        </div>`;
    })
    .join("");

  container.innerHTML = headerRow + rowsHtml;

  $$("[data-score-field]", container).forEach((input) => {
    input.addEventListener("change", () => {
      const subjId = input.dataset.subj;
      const field = input.dataset.scoreField;
      if (!exam.scores) exam.scores = {};
      if (!exam.scores[subjId]) exam.scores[subjId] = { target: "", actual: "", avg: "", note: "" };
      let val = input.value;
      if (field === "target" || field === "actual") {
        if (val !== "") {
          val = String(Math.max(0, Math.min(100, Number(val))));
          input.value = val;
        }
      }
      exam.scores[subjId][field] = val;
      const newlyUnlocked = checkAchievements();
      persist();
      const diffCell = $(`[data-diff-cell="${subjId}"]`, container);
      if (diffCell) diffCell.innerHTML = buildExamDiffHTML(exam.scores[subjId]);
      renderExamTabsAndSummary(exam);
      renderSidebarAndHeader();
      newlyUnlocked.forEach((a) => showToast(`🏅 実績解除「${a.title}」 +${a.rewardCoins} 🪙`, "gold"));
    });
  });
}

function openSubjectManagerModal() {
  const renderList = (body) => {
    const list = $("#subj-mgr-list", body);
    list.innerHTML = state.subjects
      .map(
        (s) => `
        <div class="mission-item" style="justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:8px;flex:1;">
            <span class="subject-dot" style="background:${s.color};width:13px;height:13px;"></span>
            <input type="text" class="input-field" value="${esc(s.name)}" data-rename-subj="${esc(s.id)}" style="padding:6px 10px;" maxlength="20" />
          </div>
          <button type="button" class="btn btn-danger-soft btn-sm" data-remove-subj="${esc(s.id)}" ${state.subjects.length <= 1 ? "disabled" : ""}>削除</button>
        </div>`
      )
      .join("");

    $$("[data-rename-subj]", list).forEach((inp) => {
      inp.addEventListener("change", () => {
        const s = state.subjects.find((x) => x.id === inp.dataset.renameSubj);
        if (s && inp.value.trim()) {
          s.name = inp.value.trim();
          persist();
          renderAll();
        }
      });
    });

    $$("[data-remove-subj]", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.subjects.length <= 1) return;
        state.subjects = state.subjects.filter((x) => x.id !== btn.dataset.removeSubj);
        persist();
        renderAll();
        renderList(body);
      });
    });
  };

  openModal(
    "📚 科目の追加・編集",
    `
    <div class="stack-md">
      <div id="subj-mgr-list" class="stack-sm"></div>
      <form id="subj-add-form" style="display:flex;gap:8px;">
        <input id="new-subj-name" type="text" class="input-field" placeholder="新しい科目名（例：情報Ⅰ / 保健体育）" maxlength="20" required />
        <button type="submit" class="btn btn-primary">＋ 追加</button>
      </form>
    </div>
    `,
    (body) => {
      renderList(body);
      $("#subj-add-form", body).addEventListener("submit", (e) => {
        e.preventDefault();
        const name = $("#new-subj-name", body).value.trim();
        if (!name) return;
        const color = SUBJECT_PALETTE[state.subjects.length % SUBJECT_PALETTE.length];
        state.subjects.push({ id: uid("subj"), name, color });
        $("#new-subj-name", body).value = "";
        persist();
        renderAll();
        renderList(body);
        showToast(`科目「${name}」を追加しました！`, "success");
      });
    }
  );
}

// ============================================================================
// VIEW 5: COLLECTION & RPG
// ============================================================================

function formatDexNo(no) {
  return `No.${String(no).padStart(3, "0")}`;
}

function renderCollectionView() {
  $("#collection-wallet").innerHTML = `
    <span class="stat-pill stat-pill-gold">🪙 ${state.rpg.coins} コイン</span>
    <span class="stat-pill stat-pill-green">🎟️ ${state.rpg.tickets} 召喚券</span>
  `;

  $("#btn-gacha-ticket").disabled = state.rpg.tickets < 1;
  $("#btn-gacha-ticket").textContent = `🎟️ チケットで1回（残${state.rpg.tickets}）`;
  $("#btn-gacha-coin").disabled = state.rpg.coins < 100;
  const tenBtn = $("#btn-gacha-ten");
  if (tenBtn) tenBtn.disabled = state.rpg.coins < 900;

  // Last 7 days activity chart
  const today = toDateKey();
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const daysData = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(today, i - 6);
    const dt = parseDateKey(key);
    const mins = state.studyLogs.filter((l) => l.date === key).reduce((s, l) => s + Number(l.minutes || 0), 0);
    return { label: `${dt.getDate()}(${weekdays[dt.getDay()]})`, minutes: mins, isToday: key === today };
  });
  $("#weekly-activity-chart").innerHTML = renderWeeklyActivityChart(daysData);

  // RPG Attributes
  const planPower = Math.min(99, 10 + state.weeklyPlans.filter((p) => p.done).length * 4 + state.ifThenRules.length * 5);
  const focusPower = Math.min(99, 10 + Math.floor(state.stats.totalMinutes / 12));
  const habitPower = Math.min(99, 10 + state.streak.best * 6 + state.stats.missionsCompleted * 2);
  const examPower = Math.min(
    99,
    10 +
      state.exams.reduce(
        (sum, ex) => sum + Object.values(ex.scores || {}).filter((sc) => sc.actual !== "" && sc.actual != null).length * 3,
        0
      )
  );

  $("#rpg-attributes").innerHTML = `
    <div class="attr-pill"><div class="attr-pill-label">計画力</div><div class="attr-pill-val">${planPower}</div></div>
    <div class="attr-pill"><div class="attr-pill-label">集中力</div><div class="attr-pill-val">${focusPower}</div></div>
    <div class="attr-pill"><div class="attr-pill-label">継続力</div><div class="attr-pill-val">${habitPower}</div></div>
    <div class="attr-pill"><div class="attr-pill-label">考査力</div><div class="attr-pill-val">${examPower}</div></div>
  `;

  // Companion Dex (151 characters)
  const ownedMap = state.collection.owned || {};
  const ownedCount = Object.keys(ownedMap).length;
  const pct = ((ownedCount / COMPANIONS.length) * 100).toFixed(1).replace(/\.0$/, "");
  const q = dexSearchQuery.trim().toLowerCase();

  const filtered = COMPANIONS.filter((c) => {
    const owned = (ownedMap[c.id] || 0) > 0;
    if (dexRarityFilter !== "ALL" && c.rarity !== dexRarityFilter) return false;
    if (dexOwnedFilter === "OWNED" && !owned) return false;
    if (dexOwnedFilter === "LOCKED" && owned) return false;
    if (dexCategoryFilter !== "ALL" && c.category !== dexCategoryFilter) return false;
    if (q) {
      const noStr = formatDexNo(c.no).toLowerCase();
      const plainNo = String(c.no);
      const searchable = owned
        ? `${noStr} ${plainNo} ${c.name} ${c.category} ${c.affinity}`.toLowerCase()
        : `${noStr} ${plainNo} ${c.category} ${c.affinity}`.toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    return true;
  });

  $("#dex-progress-text").textContent = `${ownedCount} / ${COMPANIONS.length} 体 発見済み（収集率 ${pct}%・表示中 ${filtered.length}体）`;

  const dexEl = $("#companion-dex-grid");
  if (filtered.length === 0) {
    dexEl.innerHTML = `<div class="empty-state" style="grid-column:1 / -1;">条件に合う相棒が見つかりませんでした。フィルタをリセットしてみてね！</div>`;
  } else {
    dexEl.innerHTML = filtered
      .map((c) => {
        const count = ownedMap[c.id] || 0;
        const owned = count > 0;
        const isPartner = state.collection.partnerId === c.id;
        return `
          <div class="dex-card ${owned ? "owned" : "locked"} ${isPartner ? "is-partner" : ""}" data-comp-id="${esc(c.id)}">
            <span class="dex-no">${formatDexNo(c.no)}</span>
            ${isPartner ? `<span class="partner-ribbon">💖 推し</span>` : ""}
            <span class="rarity-tag rarity-${c.rarity}">${c.rarity}</span>
            <div class="dex-art">${renderCompanionSVG(c)}</div>
            <div class="dex-name">${owned ? esc(c.name) : "？？？"}</div>
            <div class="dex-bond">${owned ? `★${count}・${esc(c.category)}` : `${esc(c.category)} / ${esc(c.affinity)}`}</div>
          </div>`;
      })
      .join("");
  }

  $$("[data-comp-id]", dexEl).forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.compId;
      if (!ownedMap[id]) {
        const c = getCompanion(id);
        showToast(`${formatDexNo(c.no)}（${c.rarity}・${c.category}）はまだ未発見だよ！召喚して仲間にしよう💎`);
        return;
      }
      openCompanionDetailModal(id);
    });
  });

  // Achievements (68 badges with progress bar & filters)
  const unlockedSet = new Set(state.achievementsUnlocked);
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).length;
  const badgePct = Math.round((unlockedCount / ACHIEVEMENTS.length) * 100);

  const catSelect = $("#badge-category-filter");
  if (catSelect && catSelect.options.length === 0) {
    catSelect.innerHTML = ACHIEVEMENT_CATEGORIES.map(
      (cat) => `<option value="${esc(cat.id)}">${esc(cat.label)}</option>`
    ).join("");
  }
  if (catSelect) catSelect.value = badgeCategoryFilter;

  const filteredBadges = ACHIEVEMENTS.filter((a) => {
    const unlocked = unlockedSet.has(a.id);
    if (badgeStatusFilter === "DONE" && !unlocked) return false;
    if (badgeStatusFilter === "TODO" && unlocked) return false;
    if (badgeCategoryFilter !== "ALL" && a.cat !== badgeCategoryFilter) return false;
    return true;
  });

  $("#badge-progress-text").textContent = `${unlockedCount} / ${ACHIEVEMENTS.length} 個 達成済み（${badgePct}%・表示中 ${filteredBadges.length}個）`;
  const progBar = $("#badge-progress-bar");
  if (progBar) {
    progBar.innerHTML = `<div class="bar-track"><div class="bar-fill bar-fill-gold" style="width:${badgePct}%"></div></div>`;
  }

  const achGrid = $("#achievements-grid");
  if (filteredBadges.length === 0) {
    achGrid.innerHTML = `<div class="empty-state" style="grid-column:1 / -1;">この条件のバッジはありません。</div>`;
  } else {
    achGrid.innerHTML = filteredBadges
      .map((a) => {
        const unlocked = unlockedSet.has(a.id);
        const ticketBadge = a.rewardTickets ? ` / +${a.rewardTickets}🎟️` : "";
        return `
          <div class="badge-card ${unlocked ? "unlocked" : ""}">
            <div class="badge-icon" aria-hidden="true">${a.icon}</div>
            <div>
              <div class="badge-title">${esc(a.title)} ${unlocked ? "✓" : ""}</div>
              <div class="badge-desc">${esc(a.desc)}（+${a.rewardCoins}🪙${ticketBadge}）</div>
            </div>
          </div>`;
      })
      .join("");
  }
}

function openCompanionDetailModal(compId) {
  const c = getCompanion(compId);
  const bond = state.collection.owned[compId] || 1;
  const isPartner = state.collection.partnerId === compId;

  openModal(
    `${formatDexNo(c.no)} ${c.name}`,
    `
    <div class="gacha-reveal">
      <div class="gacha-reveal-art">${renderCompanionSVG(c)}</div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;">
        <span class="rarity-tag rarity-${c.rarity}">${c.rarity}</span>
        <span class="tag-soft">${esc(c.category)}</span>
        <span class="tag-soft">得意：${esc(c.affinity)}</span>
        <span class="tag-gold">なかよし ★${bond}</span>
      </div>
      <p style="font-size:0.88rem;color:var(--ink-secondary);">${esc(c.desc)}</p>
      <div class="quote-box">
        ${c.quotes.map((q) => `<div>「${esc(q)}」</div>`).join("")}
      </div>
      <button type="button" id="set-partner-btn" class="btn btn-primary btn-full" ${isPartner ? "disabled" : ""}>
        ${isPartner ? "💖 現在の推し（パートナー）に設定中" : "💖 この子を推し（パートナー）にする"}
      </button>
    </div>
    `,
    (body) => {
      $("#set-partner-btn", body).addEventListener("click", () => {
        state.collection.partnerId = compId;
        partnerQuoteIndex = 0;
        persist();
        closeModal();
        renderAll();
        showToast(`💖 ${c.name}を推し（パートナー）に設定したよ！`, "success");
      });
    }
  );
}

function rollCompanion(guaranteedSRPlus = false) {
  // 3ヶ月（90日）で151体の大半〜コンプが狙える確率＆未発見優遇バランス
  // Rates: N 45%, R 33%, SR 16%, SSR 6% (SR+ guaranteed: SSR 25%, SR 75%)
  const roll = Math.random() * 100;
  let rarity;
  if (guaranteedSRPlus) {
    rarity = roll < 25 ? "SSR" : "SR";
  } else {
    rarity = roll < 6 ? "SSR" : roll < 22 ? "SR" : roll < 55 ? "R" : "N";
  }
  const pool = COMPANIONS.filter((c) => c.rarity === rarity);
  const ownedMap = state.collection.owned || {};
  const unownedInRarity = pool.filter((c) => !ownedMap[c.id]);

  // 75%の確率で同レアリティ内の未発見キャラを優先出現（終盤のダブり地獄を防止）
  const pickPool = unownedInRarity.length > 0 && Math.random() < 0.75 ? unownedInRarity : pool;
  return pickPool[Math.floor(Math.random() * pickPool.length)];
}

function summonCompanion(useTicket) {
  if (useTicket) {
    if (state.rpg.tickets < 1) return;
    state.rpg.tickets -= 1;
  } else {
    if (state.rpg.coins < 100) {
      showToast("コインが足りません（100コイン必要）");
      return;
    }
    state.rpg.coins -= 100;
  }

  const chosen = rollCompanion(false);
  const isNew = !state.collection.owned[chosen.id];
  state.collection.owned[chosen.id] = (state.collection.owned[chosen.id] || 0) + 1;
  if (!isNew) {
    state.rpg.coins += 35; // 重複還元ボーナス（35%還元）
  }

  const newlyUnlocked = checkAchievements();
  persist();
  renderAll();
  playChime(chosen.rarity === "SSR" || chosen.rarity === "SR" ? "levelup" : "complete");

  openModal(
    "✨ クリスタル召喚の結果！",
    `
    <div class="gacha-reveal">
      <div style="display:flex;gap:8px;align-items:center;">
        <span class="tag-soft">${formatDexNo(chosen.no)}</span>
        <span class="rarity-tag rarity-${chosen.rarity}" style="font-size:0.85rem;padding:4px 14px;">${chosen.rarity}</span>
        <span class="tag-soft">${esc(chosen.category)}</span>
      </div>
      <div class="gacha-reveal-art">${renderCompanionSVG(chosen)}</div>
      <h3 style="font-size:1.3rem;">${esc(chosen.name)}</h3>
      <span class="tag-gold">${isNew ? "🆕 NEW！151図鑑に登録されたよ！" : `★ なかよし度アップ！（★${state.collection.owned[chosen.id]} / +35 🪙還元）`}</span>
      <p style="font-size:0.86rem;color:var(--ink-secondary);">${esc(chosen.desc)}</p>
      <div class="quote-box">「${esc(chosen.quotes[0])}」</div>
      <div style="display:flex;gap:8px;width:100%;">
        <button type="button" id="summon-make-partner" class="btn btn-soft" style="flex:1;">💖 推しにする</button>
        <button type="button" id="summon-close" class="btn btn-primary" style="flex:1;">OK！</button>
      </div>
    </div>
    `,
    (body) => {
      $("#summon-make-partner", body).addEventListener("click", () => {
        state.collection.partnerId = chosen.id;
        persist();
        closeModal();
        renderAll();
        showToast(`💖 ${chosen.name}を推し（パートナー）にしたよ！`, "success");
      });
      $("#summon-close", body).addEventListener("click", closeModal);
    }
  );

  notifyAchievements(newlyUnlocked);
}

function summonTenCompanions() {
  if (state.rpg.coins < 900) {
    showToast("コインが足りません（10連は900コイン必要）");
    return;
  }
  state.rpg.coins -= 900;

  const results = [];
  let refundCoins = 0;
  let newCount = 0;

  for (let i = 0; i < 10; i += 1) {
    const chosen = rollCompanion(i === 9); // 10体目はSR以上確定！
    const isNew = !state.collection.owned[chosen.id];
    state.collection.owned[chosen.id] = (state.collection.owned[chosen.id] || 0) + 1;
    if (isNew) {
      newCount += 1;
    } else {
      refundCoins += 35;
    }
    results.push({ comp: chosen, isNew });
  }
  state.rpg.coins += refundCoins;

  const hasSSR = results.some((r) => r.comp.rarity === "SSR");
  const newlyUnlocked = checkAchievements();
  persist();
  renderAll();
  playChime("levelup");

  const gridHtml = results
    .map(
      ({ comp, isNew }) => `
      <button type="button" class="ten-pull-card ${comp.rarity === "SSR" ? "is-ssr" : ""}" data-ten-pick="${esc(comp.id)}">
        <div class="ten-pull-top">
          <span class="rarity-tag rarity-${comp.rarity}">${comp.rarity}</span>
          ${isNew ? `<span class="new-dot">NEW</span>` : ""}
        </div>
        <div class="ten-pull-art">${renderCompanionSVG(comp)}</div>
        <div class="ten-pull-name">${esc(comp.name)}</div>
        <div class="ten-pull-no">${formatDexNo(comp.no)}</div>
      </button>`
    )
    .join("");

  openModal(
    hasSSR ? "🌟 10連召喚！SSR出現！！" : "✨ 10連召喚の結果！",
    `
    <div class="stack-md">
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        <span class="tag-gold">🆕 NEW ${newCount}体</span>
        ${refundCoins > 0 ? `<span class="tag-soft">重複還元 +${refundCoins} 🪙</span>` : ""}
      </div>
      <p style="font-size:0.78rem;color:var(--ink-muted);text-align:center;">キャラをタップすると詳細を見たり、すぐ推しに設定できるよ！</p>
      <div class="ten-pull-grid">${gridHtml}</div>
      <button type="button" id="ten-close-btn" class="btn btn-primary btn-full">やったね！閉じる</button>
    </div>
    `,
    (body) => {
      $$("[data-ten-pick]", body).forEach((btn) => {
        btn.addEventListener("click", () => openCompanionDetailModal(btn.dataset.tenPick));
      });
      $("#ten-close-btn", body).addEventListener("click", closeModal);
    }
  );

  notifyAchievements(newlyUnlocked);
}

// ============================================================================
// Settings & Backup Modal
// ============================================================================

function openSettingsModal() {
  openModal(
    "⚙️ 設定・データ保存＆引き継ぎ",
    `
    <div class="stack-sm">
      <div class="settings-section">
        <h3>👤 冒険者プロフィール</h3>
        <form id="profile-settings-form" class="stack-sm">
          <div class="form-row-2">
            <div class="form-group">
              <label for="set-name" class="form-label">ニックネーム</label>
              <input id="set-name" type="text" class="input-field" value="${esc(state.profile.name)}" maxlength="20" required />
            </div>
            <div class="form-group">
              <label for="set-class" class="form-label">クラス・メモ</label>
              <input id="set-class" type="text" class="input-field" value="${esc(state.profile.className)}" maxlength="20" />
            </div>
          </div>
          <div class="form-group">
            <label for="set-style" class="form-label">勉強スタイル</label>
            <select id="set-style" class="select-field">
              <option value="gentle">🌱 まずは少しずつモード（1日10〜15分）</option>
              <option value="steady">📘 毎日コツコツモード（1日30〜45分）</option>
              <option value="challenge">🔥 しっかり挑戦モード（1日60分以上）</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">プロフィールを保存</button>
        </form>
      </div>

      <div class="settings-section">
        <h3>💾 バックアップ（JSONファイル）</h3>
        <p style="font-size:0.8rem;color:var(--ink-secondary);margin-bottom:10px;">
          データはこのブラウザに自動保存されています。機種変更やキャッシュ消去に備えてファイル保存できます。
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-export-json" class="btn btn-soft btn-sm">⬇️ バックアップを保存 (.json)</button>
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            ⬆️ バックアップから復元
            <input type="file" id="input-import-json" accept="application/json" style="display:none;" />
          </label>
        </div>
      </div>

      <div class="settings-section">
        <h3>📱 別端末への引き継ぎコード</h3>
        <p style="font-size:0.8rem;color:var(--ink-secondary);margin-bottom:8px;">
          スマホ⇔PC間でデータを移すときに使えるテキストコードです。
        </p>
        <div class="stack-sm">
          <button type="button" id="btn-copy-transfer" class="btn btn-soft btn-sm">📋 引き継ぎコードをコピー</button>
          <div style="display:flex;gap:6px;">
            <input id="input-transfer-code" type="text" class="input-field" placeholder="SQ1:... のコードを貼り付け" />
            <button type="button" id="btn-apply-transfer" class="btn btn-amber btn-sm">読込</button>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h3>🗑️ データの初期化</h3>
        <button type="button" id="btn-reset-all" class="btn btn-danger-soft btn-sm">すべてのデータを初期化して最初から始める</button>
      </div>
    </div>
    `,
    (body) => {
      $("#set-style", body).value = state.profile.style || "gentle";

      $("#profile-settings-form", body).addEventListener("submit", (e) => {
        e.preventDefault();
        state.profile.name = $("#set-name", body).value.trim() || "冒険者";
        state.profile.className = $("#set-class", body).value.trim();
        state.profile.style = $("#set-style", body).value;
        persist();
        renderAll();
        showToast("プロフィールを保存しました！", "success");
      });

      $("#btn-export-json", body).addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `study-quest-backup-${toDateKey()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("バックアップファイルを保存しました！", "success");
      });

      $("#input-import-json", body).addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          state = normalizeState(JSON.parse(text));
          persist();
          closeModal();
          renderAll();
          showToast("バックアップからデータを復元しました！", "success");
        } catch {
          showToast("JSONファイルの読み込みに失敗しました");
        }
      });

      $("#btn-copy-transfer", body).addEventListener("click", async () => {
        try {
          const code = encodeTransferCode(state);
          await navigator.clipboard.writeText(code);
          showToast("引き継ぎコードをコピーしました！", "success");
        } catch {
          showToast("コピーに失敗しました。JSONバックアップをお使いください。");
        }
      });

      $("#btn-apply-transfer", body).addEventListener("click", () => {
        const code = $("#input-transfer-code", body).value;
        try {
          state = decodeTransferCode(code);
          persist();
          closeModal();
          renderAll();
          showToast("引き継ぎコードからデータを読み込みました！", "success");
        } catch (err) {
          showToast(err.message || "コードの読み込みに失敗しました");
        }
      });

      $("#btn-reset-all", body).addEventListener("click", () => {
        if (!confirm("本当にすべての学習記録・図鑑・考査データを初期化しますか？")) return;
        state = createDefaultState();
        persist();
        closeModal();
        renderAll();
        showOnboardingIfNeeded();
        showToast("データを初期化しました");
      });
    }
  );
}

// ============================================================================
// Onboarding & Optional Passcode Gate
// ============================================================================

function initPasscodeGate() {
  if (!APP_CONFIG.CLASS_PASSCODE) return false;
  if (sessionStorage.getItem("sq_pass_ok") === APP_CONFIG.CLASS_PASSCODE) return false;

  const gate = $("#passcode-gate");
  $("#passcode-hint").textContent = APP_CONFIG.CLASS_PASSCODE_HINT;
  gate.classList.remove("hidden");
  $("#passcode-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = $("#passcode-input").value.trim();
    if (val === APP_CONFIG.CLASS_PASSCODE) {
      sessionStorage.setItem("sq_pass_ok", val);
      gate.classList.add("hidden");
      showOnboardingIfNeeded();
    } else {
      $("#passcode-error").classList.remove("hidden");
    }
  });
  return true;
}

function showOnboardingIfNeeded() {
  if (state.onboarded) return;
  const modal = $("#onboarding-modal");
  let chosenStarter = STARTER_IDS[0];

  const starterGrid = $("#ob-starter-grid");
  const renderStarters = () => {
    starterGrid.innerHTML = STARTER_IDS.map((id) => {
      const c = getCompanion(id);
      return `
        <button type="button" class="starter-option ${chosenStarter === id ? "selected" : ""}" data-starter="${id}">
          ${renderCompanionSVG(c)}
          <strong style="font-size:0.8rem;">${esc(c.name)}</strong>
          <small style="font-size:0.7rem;color:var(--ink-muted);">${esc(c.affinity)}</small>
        </button>`;
    }).join("");
    $$("[data-starter]", starterGrid).forEach((btn) => {
      btn.addEventListener("click", () => {
        chosenStarter = btn.dataset.starter;
        renderStarters();
      });
    });
  };
  renderStarters();
  modal.classList.remove("hidden");

  $("#ob-skip-btn").onclick = () => {
    state.onboarded = true;
    persist();
    modal.classList.add("hidden");
    renderAll();
  };

  $("#onboarding-form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#ob-name").value.trim() || "冒険者";
    const className = $("#ob-class").value.trim();
    const styleKey = $('input[name="ob-style"]:checked')?.value || "gentle";
    const styleCfg = STUDY_STYLES[styleKey] || STUDY_STYLES.gentle;

    state.onboarded = true;
    state.profile.name = name;
    state.profile.className = className;
    state.profile.style = styleKey;
    state.goals.weeklyTargetMinutes = styleCfg.weeklyMinutes;
    state.dailyMissions = styleCfg.missions.map((m) => ({
      id: uid("mis"),
      title: m.title,
      difficulty: m.difficulty,
      subjectId: m.subjectId,
      doneDate: null,
    }));
    state.collection.owned = { [chosenStarter]: 1 };
    state.collection.partnerId = chosenStarter;

    persist();
    modal.classList.add("hidden");
    renderAll();
    showToast(`ようこそ ${name}！${getCompanion(chosenStarter).name}と冒険スタート！`, "gold");
  };
}

// ============================================================================
// Global Event Listeners Initialization
// ============================================================================

function bindGlobalEvents() {
  // Navigation
  $$(".nav-item, .mobile-nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  $$("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goto));
  });

  // Modal close
  $("#app-modal-close").addEventListener("click", closeModal);
  $("#app-modal").addEventListener("click", (e) => {
    if (e.target === $("#app-modal")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#app-modal").classList.contains("hidden")) closeModal();
  });

  // Settings buttons
  $("#open-settings-btn").addEventListener("click", openSettingsModal);
  $("#mobile-settings-btn").addEventListener("click", openSettingsModal);

  // Home 2-Min Ignition & 25-Min Quick Start
  $("#btn-start-2min").addEventListener("click", () => {
    const subj = $("#ignition-subject-select").value;
    switchView("focus");
    $("#focus-subject").value = subj;
    selectTimerMode("ignite", true);
    startTimer();
  });
  $("#btn-start-25min").addEventListener("click", () => {
    const subj = $("#ignition-subject-select").value;
    switchView("focus");
    $("#focus-subject").value = subj;
    selectTimerMode("pomodoro", true);
  });
  $("#home-add-mission-btn").addEventListener("click", () => openMissionModal());

  // Timer controls
  $$(".mode-pill").forEach((btn) => {
    btn.addEventListener("click", () => selectTimerMode(btn.dataset.mode, true));
  });
  $("#timer-start-btn").addEventListener("click", startTimer);
  $("#timer-pause-btn").addEventListener("click", pauseTimer);
  $("#timer-finish-early-btn").addEventListener("click", finishEarlyAndLog);
  $("#timer-reset-btn").addEventListener("click", resetTimer);
  $("#timer-sound-toggle").addEventListener("change", (e) => {
    state.profile.soundEnabled = e.target.checked;
    persist();
  });

  // 2-min ignition continuation buttons
  $("#btn-ignite-plus10").addEventListener("click", () => {
    const acc = timer.accumulatedFocusMinutes;
    selectTimerMode("light", true);
    timer.accumulatedFocusMinutes = acc;
    startTimer();
    showToast("🌱 ナイス勢い！そのまま＋10分チャレンジ！", "success");
  });
  $("#btn-ignite-plus25").addEventListener("click", () => {
    const acc = timer.accumulatedFocusMinutes;
    selectTimerMode("pomodoro", true);
    timer.accumulatedFocusMinutes = acc;
    startTimer();
    showToast("🍅 最高！このまま25分ポモドーロへ突入！", "gold");
  });
  $("#btn-ignite-done").addEventListener("click", () => {
    const mins = Math.max(2, timer.accumulatedFocusMinutes);
    timer.accumulatedFocusMinutes = 0;
    $("#ignite-continue-box").classList.add("hidden");
    openSessionReflectionModal(mins, "ignite", false);
  });

  // Manual study log
  $("#manual-log-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const subjectId = $("#manual-subject").value;
    const minutes = Math.max(1, Math.min(360, Number($("#manual-minutes").value) || 10));
    const topic = $("#manual-topic").value.trim() || "自主学習";
    const addReview = $("#manual-add-review").checked;
    $("#manual-topic").value = "";
    logStudySession({ subjectId, topic, minutes, mode: "manual", addReview });
  });

  // Plan View controls
  $("#goal-weekly-minutes").addEventListener("input", (e) => {
    $("#goal-weekly-minutes-label").textContent = `${formatMinutes(e.target.value)}（${e.target.value}分）`;
  });
  $("#save-goals-btn").addEventListener("click", () => {
    state.goals.termGoal = $("#goal-term").value.trim();
    state.goals.weekGoal = $("#goal-week").value.trim();
    state.goals.weeklyTargetMinutes = Number($("#goal-weekly-minutes").value) || 180;
    persist();
    renderAll();
    showToast("🎯 目標とボスHPを保存したよ！", "success");
  });
  $("#btn-add-ifthen").addEventListener("click", openIfThenModal);
  $("#btn-add-plan-block").addEventListener("click", () => openPlanModal(toDateKey()));
  $("#btn-auto-suggest-week").addEventListener("click", autoSuggestWeekPlan);
  $("#week-prev-btn").addEventListener("click", () => { weekOffset -= 1; renderPlanView(); });
  $("#week-next-btn").addEventListener("click", () => { weekOffset += 1; renderPlanView(); });
  $("#week-today-btn").addEventListener("click", () => { weekOffset = 0; renderPlanView(); });
  $("#plan-add-mission-btn").addEventListener("click", () => openMissionModal());
  $("#btn-mission-presets").addEventListener("click", openMissionPresetsModal);

  // Exams View controls
  $("#btn-manage-subjects").addEventListener("click", openSubjectManagerModal);
  $("#exam-name-input").addEventListener("change", (e) => {
    const ex = getActiveExam();
    if (ex && e.target.value.trim()) {
      ex.name = e.target.value.trim();
      persist();
      renderExamsView();
    }
  });
  $("#exam-date-input").addEventListener("change", (e) => {
    const ex = getActiveExam();
    if (ex) {
      ex.date = e.target.value;
      persist();
      renderAll();
    }
  });
  $("#exam-reflection-input").addEventListener("change", (e) => {
    const ex = getActiveExam();
    if (ex) {
      ex.reflection = e.target.value;
      persist();
    }
  });
  $("#btn-claim-exam-reward").addEventListener("click", () => {
    const ex = getActiveExam();
    if (!ex || ex.rewardClaimed) return;
    ex.rewardClaimed = true;
    grantRewards({ exp: 60, coins: 50, tickets: 1, reason: `「${ex.name}」結果記録ボーナス！` });
  });
  $("#exam-chart-subject-filter").addEventListener("change", (e) => {
    examChartSubjectFilter = e.target.value;
    renderExamsView();
  });

  // Collection & Gacha controls
  $("#btn-gacha-ticket").addEventListener("click", () => summonCompanion(true));
  $("#btn-gacha-coin").addEventListener("click", () => summonCompanion(false));
  $("#btn-gacha-ten")?.addEventListener("click", summonTenCompanions);
  $$("#dex-rarity-filters .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      dexRarityFilter = chip.dataset.rarity;
      $$("#dex-rarity-filters .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderCollectionView();
    });
  });
  $$("#dex-owned-filters .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      dexOwnedFilter = chip.dataset.owned;
      $$("#dex-owned-filters .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderCollectionView();
    });
  });
  $("#dex-category-filter")?.addEventListener("change", (e) => {
    dexCategoryFilter = e.target.value;
    renderCollectionView();
  });
  $("#dex-search-input")?.addEventListener("input", (e) => {
    dexSearchQuery = e.target.value;
    renderCollectionView();
  });
  $$("#badge-status-filters .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      badgeStatusFilter = chip.dataset.bstatus;
      $$("#badge-status-filters .chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderCollectionView();
    });
  });
  $("#badge-category-filter")?.addEventListener("change", (e) => {
    badgeCategoryFilter = e.target.value;
    renderCollectionView();
  });
}

// ============================================================================
// Bootstrap
// ============================================================================

function init() {
  bindGlobalEvents();
  renderAll();
  const gated = initPasscodeGate();
  if (!gated) {
    showOnboardingIfNeeded();
  }
}

init();
