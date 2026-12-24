/**
 * ローカル保存（localStorage）・データ移行（JSON / 引き継ぎコード）・日付＆RPG計算ユーティリティ
 */

import { APP_CONFIG } from "./config.js";
import {
  DEFAULT_SUBJECTS,
  DEFAULT_EXAMS,
  HERO_TITLES,
  STUDY_STYLES,
  IF_THEN_PRESETS,
} from "./data.js";

export function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** ローカルタイムゾーンで YYYY-MM-DD を返す */
export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateKey, delta) {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

export function diffDays(fromKey, toKey) {
  const a = parseDateKey(fromKey);
  const b = parseDateKey(toKey);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

/** 指定日を含む週の月曜日 YYYY-MM-DD を返す */
export function getWeekStartKey(date = new Date(), weekOffset = 0) {
  const dt = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = dt.getDay(); // 0=Sun, 1=Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diffToMon + weekOffset * 7);
  return toDateKey(dt);
}

export function formatMinutes(mins) {
  const m = Math.max(0, Math.round(mins));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}分`;
  if (r === 0) return `${h}時間`;
  return `${h}時間${String(r).padStart(2, "0")}分`;
}

/** レベル計算（緩やかな成長カーブで序盤のレベルアップを楽しく！） */
export function expForLevel(level) {
  return Math.round(60 + (level - 1) * 35 + Math.pow(level - 1, 1.35) * 12);
}

export function getLevelInfo(totalExp) {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalExp));
  while (remaining >= expForLevel(level)) {
    remaining -= expForLevel(level);
    level += 1;
  }
  const needed = expForLevel(level);
  const titleObj = [...HERO_TITLES].reverse().find((t) => level >= t.minLevel) || HERO_TITLES[0];
  return {
    level,
    title: titleObj.title,
    currentExp: remaining,
    neededExp: needed,
    pct: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export function createDefaultState() {
  const today = toDateKey();
  const starterStyle = STUDY_STYLES.gentle;
  return {
    version: 1,
    onboarded: false,
    profile: {
      name: "冒険者",
      className: "高1",
      style: "gentle",
      soundEnabled: true,
    },
    rpg: {
      totalExp: 0,
      coins: 100, // 最初の1回ガチャを楽しめるプレゼントコイン
      tickets: 2, // 初回召喚チケット2枚（序盤から推しに出会いやすく）
      freezeTickets: 2, // おやすみチケット（ストリーク保護）
      bossRewardsClaimed: {}, // { weekStartKey: true }
    },
    streak: {
      current: 0,
      best: 0,
      lastActiveDate: null,
    },
    stats: {
      totalMinutes: 0,
      missionsCompleted: 0,
      reviewsCompleted: 0,
    },
    subjects: DEFAULT_SUBJECTS.map((s) => ({ ...s })),
    goals: {
      termGoal: "",
      weekGoal: "",
      weeklyTargetMinutes: starterStyle.weeklyMinutes,
    },
    ifThenRules: [
      { id: uid("ift"), ...IF_THEN_PRESETS[0] },
    ],
    dailyMissions: starterStyle.missions.map((m) => ({
      id: uid("mis"),
      title: m.title,
      difficulty: m.difficulty,
      subjectId: m.subjectId,
      doneDate: null,
    })),
    missionBonusClaimedDate: null,
    weeklyPlans: [
      {
        id: uid("pln"),
        date: today,
        startTime: "17:00",
        endTime: "17:10",
        slot: "放課後",
        subjectId: "english",
        title: "英単語を10個チェック（まずは5分から）",
        minutes: 10,
        done: false,
      },
    ],
    studyLogs: [], // { id, date, timestamp, subjectId, topic, minutes, mode, rating, reflection }
    reviewQuests: [], // { id, subjectId, topic, stageIndex, dueDate, createdDate, completed }
    exams: DEFAULT_EXAMS.map((e) => ({ ...e, scores: {} })),
    collection: {
      owned: { c01: 1 }, // { companionId: count }
      partnerId: "c01",
    },
    achievementsUnlocked: [], // [achievementId]
    lastSavedAt: new Date().toISOString(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch (err) {
    console.warn("Failed to load state, falling back to defaults:", err);
    return createDefaultState();
  }
}

export function normalizeState(raw) {
  const def = createDefaultState();
  const s = {
    ...def,
    ...raw,
    profile: { ...def.profile, ...(raw.profile || {}) },
    rpg: { ...def.rpg, ...(raw.rpg || {}), bossRewardsClaimed: { ...(raw.rpg?.bossRewardsClaimed || {}) } },
    streak: { ...def.streak, ...(raw.streak || {}) },
    stats: { ...def.stats, ...(raw.stats || {}) },
    goals: { ...def.goals, ...(raw.goals || {}) },
    collection: {
      owned: { ...(raw.collection?.owned || def.collection.owned) },
      partnerId: raw.collection?.partnerId || def.collection.partnerId,
    },
  };
  if (!Array.isArray(s.subjects) || s.subjects.length === 0) s.subjects = def.subjects;
  if (!Array.isArray(s.exams) || s.exams.length === 0) s.exams = def.exams;
  if (!Array.isArray(s.dailyMissions)) s.dailyMissions = def.dailyMissions;
  if (!Array.isArray(s.weeklyPlans)) s.weeklyPlans = [];
  if (!Array.isArray(s.studyLogs)) s.studyLogs = [];
  if (!Array.isArray(s.reviewQuests)) s.reviewQuests = [];
  if (!Array.isArray(s.ifThenRules)) s.ifThenRules = [];
  if (!Array.isArray(s.achievementsUnlocked)) s.achievementsUnlocked = [];
  return s;
}

export function saveState(state) {
  state.lastSavedAt = new Date().toISOString();
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.error("Failed to save state:", err);
    return false;
  }
}

/**
 * 連続学習日数（ストリーク）更新
 * 1日だけ空いてしまった場合、おやすみチケットがあれば自動消費してストリークを守る！
 */
export function recordActivityForStreak(state, todayKey = toDateKey()) {
  const last = state.streak.lastActiveDate;
  if (last === todayKey) return { streakChanged: false, freezeUsed: false };

  let freezeUsed = false;
  if (!last) {
    state.streak.current = 1;
  } else {
    const gap = diffDays(last, todayKey);
    if (gap === 1) {
      state.streak.current += 1;
    } else if (gap === 2 && state.rpg.freezeTickets > 0) {
      state.rpg.freezeTickets -= 1;
      state.streak.current += 1;
      freezeUsed = true;
    } else if (gap > 1) {
      state.streak.current = 1;
    }
  }
  state.streak.lastActiveDate = todayKey;
  if (state.streak.current > state.streak.best) {
    state.streak.best = state.streak.current;
  }
  return { streakChanged: true, freezeUsed };
}

/** UTF-8安全な引き継ぎコードエンコード/デコード */
export function encodeTransferCode(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return "SQ1:" + btoa(bin);
}

export function decodeTransferCode(code) {
  const trimmed = (code || "").trim();
  if (!trimmed.startsWith("SQ1:")) {
    throw new Error("引き継ぎコードの形式が正しくありません（SQ1: で始まるコードを入力してください）");
  }
  const bin = atob(trimmed.slice(4));
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  return normalizeState(JSON.parse(json));
}
