/**
 * STUDY QUEST — 3ヶ月以上楽しく続けられる実績バッジ（全64種・8カテゴリ）
 * 序盤の小さな成功体験から、3ヶ月（90日）継続・151体コンプまで途切れず目標が続きます。
 */

import { COMPANIONS } from "./companions.js";

const uniqueStudyDays = (s) => new Set((s.studyLogs || []).map((l) => l.date)).size;
const countMode = (s, mode) => (s.studyLogs || []).filter((l) => l.mode === mode).length;
const uniqueSubjectsStudied = (s) => new Set((s.studyLogs || []).map((l) => l.subjectId)).size;
const donePlansCount = (s) => (s.weeklyPlans || []).filter((p) => p.done).length;
const bossDefeatedCount = (s) => Object.keys(s.rpg?.bossRewardsClaimed || {}).length;
const ownedCount = (s) => Object.keys(s.collection?.owned || {}).length;
const maxBond = (s) => Math.max(0, ...Object.values(s.collection?.owned || {}));
const ownedSSRCount = (s) => {
  const owned = s.collection?.owned || {};
  return COMPANIONS.filter((c) => c.rarity === "SSR" && owned[c.id] > 0).length;
};
const examsWithActuals = (s) =>
  (s.exams || []).filter(
    (ex) => Object.values(ex.scores || {}).filter((sc) => sc.actual !== "" && sc.actual != null).length >= 3
  ).length;
const examAchievedTotal = (s) =>
  (s.exams || []).reduce(
    (sum, ex) =>
      sum +
      Object.values(ex.scores || {}).filter(
        (sc) =>
          sc.target !== "" &&
          sc.target != null &&
          sc.actual !== "" &&
          sc.actual != null &&
          Number(sc.actual) >= Number(sc.target)
      ).length,
    0
  );

// Level helper (duplicated lightweight formula to avoid circular imports)
function calcLevel(totalExp) {
  let lv = 1;
  let rem = Math.max(0, Math.floor(totalExp || 0));
  while (true) {
    const need = Math.round(60 + (lv - 1) * 35 + Math.pow(lv - 1, 1.35) * 12);
    if (rem < need) break;
    rem -= need;
    lv += 1;
  }
  return lv;
}

export const ACHIEVEMENT_CATEGORIES = [
  { id: "ALL", label: "すべて" },
  { id: "start", label: "⚡ スタート＆集中" },
  { id: "time", label: "⏱️ 累計時間" },
  { id: "habit", label: "🔥 継続・3ヶ月" },
  { id: "plan", label: "📅 計画・ミッション" },
  { id: "brain", label: "🧠 脳科学・復習" },
  { id: "rpg", label: "⚔️ ボス・レベル" },
  { id: "exam", label: "📝 定期考査・科目" },
  { id: "dex", label: "✨ 151体図鑑" },
];

export const ACHIEVEMENTS = [
  // ==========================================================================
  // 1. スタート＆集中モード（10個）
  // ==========================================================================
  { id: "a_first_ignite", cat: "start", icon: "⚡", title: "はじめの一歩", desc: "はじめて勉強セッションを完了した", rewardCoins: 30, check: (s) => s.studyLogs.length >= 1 },
  { id: "a_2min_hero", cat: "start", icon: "🚀", title: "作業興奮スイッチON", desc: "2分スタートモードを1回クリア", rewardCoins: 25, check: (s) => countMode(s, "ignite") >= 1 },
  { id: "a_2min_10", cat: "start", icon: "⚙️", title: "2分スタートの達人", desc: "2分スタートモードを累計10回クリア", rewardCoins: 50, check: (s) => countMode(s, "ignite") >= 10 },
  { id: "a_2min_30", cat: "start", icon: "🌠", title: "ゼロをイチにする天才", desc: "2分スタートモードを累計30回クリア", rewardCoins: 90, rewardTickets: 1, check: (s) => countMode(s, "ignite") >= 30 },
  { id: "a_light_5", cat: "start", icon: "🌱", title: "ライト集中ランナー", desc: "10分ライトモードを累計5回クリア", rewardCoins: 35, check: (s) => countMode(s, "light") >= 5 },
  { id: "a_pomo_1", cat: "start", icon: "🍅", title: "ポモドーロ入門", desc: "25分標準モードを1回完了", rewardCoins: 35, check: (s) => countMode(s, "pomodoro") >= 1 },
  { id: "a_pomo_10", cat: "start", icon: "🔥", title: "25分リズムの使い手", desc: "25分標準モードを累計10回完了", rewardCoins: 60, check: (s) => countMode(s, "pomodoro") >= 10 },
  { id: "a_pomo_30", cat: "start", icon: "💥", title: "ポモドーロ・マスター", desc: "25分標準モードを累計30回完了", rewardCoins: 100, rewardTickets: 1, check: (s) => countMode(s, "pomodoro") >= 30 },
  { id: "a_pomo_60", cat: "start", icon: "👑", title: "集中のグランドマスター", desc: "25分標準モードを累計60回完了", rewardCoins: 150, rewardTickets: 1, check: (s) => countMode(s, "pomodoro") >= 60 },
  { id: "a_deep_1", cat: "start", icon: "🌊", title: "ディープ集中デビュー", desc: "50分ディープモードを1回完了", rewardCoins: 50, check: (s) => countMode(s, "deep") >= 1 },

  // ==========================================================================
  // 2. 累計学習時間（10個：30分〜100時間まで3ヶ月しっかり刻む）
  // ==========================================================================
  { id: "a_time_30", cat: "time", icon: "🕯️", title: "まずは30分突破", desc: "累計勉強時間が30分に到達", rewardCoins: 25, check: (s) => s.stats.totalMinutes >= 30 },
  { id: "a_time_60", cat: "time", icon: "⏱️", title: "累計1時間突破", desc: "累計勉強時間が1時間（60分）に到達", rewardCoins: 40, check: (s) => s.stats.totalMinutes >= 60 },
  { id: "a_time_180", cat: "time", icon: "📘", title: "累計3時間突破", desc: "累計勉強時間が3時間に到達", rewardCoins: 55, check: (s) => s.stats.totalMinutes >= 180 },
  { id: "a_time_300", cat: "time", icon: "🏔️", title: "累計5時間突破", desc: "累計勉強時間が5時間に到達", rewardCoins: 75, check: (s) => s.stats.totalMinutes >= 300 },
  { id: "a_time_600", cat: "time", icon: "🧭", title: "累計10時間の大台", desc: "累計勉強時間が10時間に到達", rewardCoins: 100, rewardTickets: 1, check: (s) => s.stats.totalMinutes >= 600 },
  { id: "a_time_1200", cat: "time", icon: "🛡️", title: "累計20時間突破", desc: "累計勉強時間が20時間に到達", rewardCoins: 120, check: (s) => s.stats.totalMinutes >= 1200 },
  { id: "a_time_2100", cat: "time", icon: "⚔️", title: "累計35時間・1ヶ月級", desc: "累計勉強時間が35時間に到達", rewardCoins: 150, rewardTickets: 1, check: (s) => s.stats.totalMinutes >= 2100 },
  { id: "a_time_3000", cat: "time", icon: "🏅", title: "累計50時間・努力の証", desc: "累計勉強時間が50時間に到達", rewardCoins: 180, rewardTickets: 1, check: (s) => s.stats.totalMinutes >= 3000 },
  { id: "a_time_4500", cat: "time", icon: "🌟", title: "累計75時間・2ヶ月超え", desc: "累計勉強時間が75時間に到達", rewardCoins: 220, rewardTickets: 1, check: (s) => s.stats.totalMinutes >= 4500 },
  { id: "a_time_6000", cat: "time", icon: "🏆", title: "累計100時間・伝説の学び手", desc: "累計勉強時間が100時間に到達！", rewardCoins: 350, rewardTickets: 2, check: (s) => s.stats.totalMinutes >= 6000 },

  // ==========================================================================
  // 3. 連続記録＆累計学習日数（11個：3ヶ月＝90日まで伴走！）
  // ==========================================================================
  { id: "a_streak_2", cat: "habit", icon: "🌿", title: "2日連続ログイン学習", desc: "2日連続で学習を記録した", rewardCoins: 30, check: (s) => s.streak.best >= 2 },
  { id: "a_streak_3", cat: "habit", icon: "🌱", title: "3日坊主を超えた！", desc: "3日連続で学習を記録した", rewardCoins: 45, check: (s) => s.streak.best >= 3 },
  { id: "a_streak_7", cat: "habit", icon: "🌟", title: "1週間連続達成", desc: "7日連続で学習を記録した", rewardCoins: 90, rewardTickets: 1, check: (s) => s.streak.best >= 7 },
  { id: "a_streak_14", cat: "habit", icon: "🔥", title: "2週間連続達成", desc: "14日連続で学習を記録した", rewardCoins: 120, check: (s) => s.streak.best >= 14 },
  { id: "a_streak_21", cat: "habit", icon: "🧠", title: "21日の習慣化ライン", desc: "脳に習慣が定着する21日連続を達成！", rewardCoins: 160, rewardTickets: 1, check: (s) => s.streak.best >= 21 },
  { id: "a_streak_30", cat: "habit", icon: "🌙", title: "1ヶ月連続の奇跡", desc: "30日連続で学習を記録した", rewardCoins: 200, rewardTickets: 1, check: (s) => s.streak.best >= 30 },
  { id: "a_streak_60", cat: "habit", icon: "💎", title: "2ヶ月連続の鉄人", desc: "60日連続で学習を記録した", rewardCoins: 300, rewardTickets: 2, check: (s) => s.streak.best >= 60 },
  { id: "a_days_10", cat: "habit", icon: "📆", title: "累計10日登頂", desc: "途切れてもOK！累計10日学習を記録", rewardCoins: 50, check: (s) => uniqueStudyDays(s) >= 10 },
  { id: "a_days_30", cat: "habit", icon: "🗓️", title: "1ヶ月ぶんの足跡（30日）", desc: "累計30日ぶん学習を記録した", rewardCoins: 120, rewardTickets: 1, check: (s) => uniqueStudyDays(s) >= 30 },
  { id: "a_days_60", cat: "habit", icon: "🌅", title: "2ヶ月ぶんの足跡（60日）", desc: "累計60日ぶん学習を記録した", rewardCoins: 200, rewardTickets: 1, check: (s) => uniqueStudyDays(s) >= 60 },
  { id: "a_days_90", cat: "habit", icon: "👑", title: "3ヶ月制覇（累計90日）", desc: "3ヶ月（累計90日）学び続けた大偉業！", rewardCoins: 400, rewardTickets: 3, check: (s) => uniqueStudyDays(s) >= 90 },

  // ==========================================================================
  // 4. デイリーミッション＆週間計画（8個）
  // ==========================================================================
  { id: "a_mission_1", cat: "plan", icon: "✅", title: "初ミッション達成", desc: "デイリーミッションを初めてクリア", rewardCoins: 25, check: (s) => s.stats.missionsCompleted >= 1 },
  { id: "a_mission_10", cat: "plan", icon: "🎯", title: "ミッションハンター", desc: "デイリーミッションを累計10回クリア", rewardCoins: 55, check: (s) => s.stats.missionsCompleted >= 10 },
  { id: "a_mission_30", cat: "plan", icon: "🏹", title: "デイリー職人", desc: "デイリーミッションを累計30回クリア", rewardCoins: 90, rewardTickets: 1, check: (s) => s.stats.missionsCompleted >= 30 },
  { id: "a_mission_100", cat: "plan", icon: "🎖️", title: "100ミッション達成", desc: "デイリーミッションを累計100回クリア", rewardCoins: 180, rewardTickets: 1, check: (s) => s.stats.missionsCompleted >= 100 },
  { id: "a_mission_250", cat: "plan", icon: "🏅", title: "3ヶ月のデイリー王者", desc: "デイリーミッションを累計250回クリア", rewardCoins: 300, rewardTickets: 2, check: (s) => s.stats.missionsCompleted >= 250 },
  { id: "a_plan_3", cat: "plan", icon: "📅", title: "自分の設計図", desc: "1週間スケジュールに予定を3つ以上作成", rewardCoins: 30, check: (s) => s.weeklyPlans.length >= 3 },
  { id: "a_plan_done_10", cat: "plan", icon: "🗺️", title: "計画どおりの実行者", desc: "スケジュール予定を累計10個クリア", rewardCoins: 70, check: (s) => donePlansCount(s) >= 10 },
  { id: "a_plan_done_40", cat: "plan", icon: "🧭", title: "セルフマネジメント達人", desc: "スケジュール予定を累計40個クリア", rewardCoins: 150, rewardTickets: 1, check: (s) => donePlansCount(s) >= 40 },

  // ==========================================================================
  // 5. 脳科学＆復習クエスト（6個）
  // ==========================================================================
  { id: "a_ifthen_1", cat: "brain", icon: "🧠", title: "習慣ハッカー", desc: "If-Thenルールを1つ以上設定した", rewardCoins: 25, check: (s) => s.ifThenRules.length >= 1 },
  { id: "a_ifthen_3", cat: "brain", icon: "⚡", title: "自動操縦システム完成", desc: "If-Thenルールを3つ以上設定した", rewardCoins: 50, check: (s) => s.ifThenRules.length >= 3 },
  { id: "a_review_1", cat: "brain", icon: "🔁", title: "忘却曲線の攻略者", desc: "復習クエストを1回クリアした", rewardCoins: 35, check: (s) => s.stats.reviewsCompleted >= 1 },
  { id: "a_review_10", cat: "brain", icon: "🧬", title: "長期記憶の使い手", desc: "復習クエストを累計10回クリア", rewardCoins: 75, check: (s) => s.stats.reviewsCompleted >= 10 },
  { id: "a_review_30", cat: "brain", icon: "💡", title: "アクティブリコール達人", desc: "復習クエストを累計30回クリア", rewardCoins: 130, rewardTickets: 1, check: (s) => s.stats.reviewsCompleted >= 30 },
  { id: "a_review_60", cat: "brain", icon: "🔮", title: "忘れない脳のマスター", desc: "復習クエストを累計60回クリア", rewardCoins: 220, rewardTickets: 1, check: (s) => s.stats.reviewsCompleted >= 60 },

  // ==========================================================================
  // 6. レベル＆ウィークリーボス（7個：毎週のボス撃破×12週＝3ヶ月！）
  // ==========================================================================
  { id: "a_lv_5", cat: "rpg", icon: "⭐", title: "冒険者ランク Lv.5", desc: "レベル5に到達した", rewardCoins: 50, check: (s) => calcLevel(s.rpg.totalExp) >= 5 },
  { id: "a_lv_12", cat: "rpg", icon: "🌟", title: "計画のナビゲーター Lv.12", desc: "レベル12に到達した", rewardCoins: 100, rewardTickets: 1, check: (s) => calcLevel(s.rpg.totalExp) >= 12 },
  { id: "a_lv_20", cat: "rpg", icon: "💫", title: "記憶のマスター Lv.20", desc: "レベル20に到達した", rewardCoins: 160, rewardTickets: 1, check: (s) => calcLevel(s.rpg.totalExp) >= 20 },
  { id: "a_lv_30", cat: "rpg", icon: "👑", title: "星詠みの賢者 Lv.30", desc: "レベル30に到達した", rewardCoins: 250, rewardTickets: 2, check: (s) => calcLevel(s.rpg.totalExp) >= 30 },
  { id: "a_boss_1", cat: "rpg", icon: "⚔️", title: "初ボス撃破！", desc: "ウィークリーボスを初めて撃破した", rewardCoins: 60, check: (s) => bossDefeatedCount(s) >= 1 },
  { id: "a_boss_4", cat: "rpg", icon: "🛡️", title: "1ヶ月ボス討伐隊（4勝）", desc: "ウィークリーボスを累計4体撃破", rewardCoins: 120, rewardTickets: 1, check: (s) => bossDefeatedCount(s) >= 4 },
  { id: "a_boss_12", cat: "rpg", icon: "🐉", title: "3ヶ月ボス完全制覇（12勝）", desc: "ウィークリーボスを累計12体撃破！", rewardCoins: 300, rewardTickets: 2, check: (s) => bossDefeatedCount(s) >= 12 },

  // ==========================================================================
  // 7. 定期考査（年5回）＆科目バランス（6個）
  // ==========================================================================
  { id: "a_exam_goal", cat: "exam", icon: "📝", title: "考査への挑戦状", desc: "定期考査で5科目以上の目標点を入力", rewardCoins: 45, check: (s) => s.exams.some((ex) => Object.values(ex.scores || {}).filter((sc) => sc.target !== "" && sc.target != null).length >= 5) },
  { id: "a_exam_rec_1", cat: "exam", icon: "📊", title: "定期考査・初記録", desc: "定期考査の結果を3科目以上記録した", rewardCoins: 60, check: (s) => examsWithActuals(s) >= 1 },
  { id: "a_exam_rec_2", cat: "exam", icon: "📈", title: "成長の比較グラフ", desc: "定期考査の結果を2回ぶん記録した", rewardCoins: 120, rewardTickets: 1, check: (s) => examsWithActuals(s) >= 2 },
  { id: "a_exam_rec_5", cat: "exam", icon: "🎓", title: "年5回の考査コンプリート", desc: "年5回すべての定期考査を記録した！", rewardCoins: 300, rewardTickets: 2, check: (s) => examsWithActuals(s) >= 5 },
  { id: "a_exam_pass_5", cat: "exam", icon: "🎯", title: "目標点ハンター", desc: "定期考査で累計5科目以上、目標点を達成", rewardCoins: 120, rewardTickets: 1, check: (s) => examAchievedTotal(s) >= 5 },
  { id: "a_subj_all", cat: "exam", icon: "🌈", title: "全科目バランス攻略", desc: "累計6科目以上の勉強ログを記録した", rewardCoins: 80, check: (s) => uniqueSubjectsStudied(s) >= 6 },

  // ==========================================================================
  // 8. 151体図鑑コレクション＆推し活（6個 + 4個 = 10個 → 計68個でもOK、綺麗に10個！）
  // ==========================================================================
  { id: "a_dex_3", cat: "dex", icon: "🐾", title: "はじめてのパーティ", desc: "相棒図鑑を3体以上あつめた", rewardCoins: 35, check: (s) => ownedCount(s) >= 3 },
  { id: "a_dex_10", cat: "dex", icon: "✨", title: "推し探しスタート（10体）", desc: "相棒図鑑を10体以上あつめた", rewardCoins: 60, check: (s) => ownedCount(s) >= 10 },
  { id: "a_dex_25", cat: "dex", icon: "📖", title: "図鑑コレクター（25体）", desc: "相棒図鑑を25体以上あつめた", rewardCoins: 100, rewardTickets: 1, check: (s) => ownedCount(s) >= 25 },
  { id: "a_dex_50", cat: "dex", icon: "💫", title: "50体の大パーティ！", desc: "相棒図鑑を50体以上あつめた", rewardCoins: 140, rewardTickets: 1, check: (s) => ownedCount(s) >= 50 },
  { id: "a_dex_75", cat: "dex", icon: "💎", title: "図鑑ハーフコンプ（75体）", desc: "151体の半分・75体以上と出会った！", rewardCoins: 200, rewardTickets: 1, check: (s) => ownedCount(s) >= 75 },
  { id: "a_dex_100", cat: "dex", icon: "🌟", title: "100体突破のカリスマ", desc: "相棒図鑑を100体以上あつめた！", rewardCoins: 260, rewardTickets: 2, check: (s) => ownedCount(s) >= 100 },
  { id: "a_dex_130", cat: "dex", icon: "🔥", title: "コンプ目前（130体）", desc: "相棒図鑑を130体以上あつめた！", rewardCoins: 320, rewardTickets: 2, check: (s) => ownedCount(s) >= 130 },
  { id: "a_dex_151", cat: "dex", icon: "🏆", title: "151体完全コンプリート！", desc: "全151体の相棒と出会った伝説のコレクター", rewardCoins: 500, rewardTickets: 3, check: (s) => ownedCount(s) >= 151 },
  { id: "a_ssr_1", cat: "dex", icon: "🌠", title: "伝説との出会い（初SSR）", desc: "レアリティSSRの相棒を初めて仲間にした", rewardCoins: 80, check: (s) => ownedSSRCount(s) >= 1 },
  { id: "a_bond_3", cat: "dex", icon: "💖", title: "推しとの深い絆（★3）", desc: "同じ相棒のなかよし度が★3以上に到達", rewardCoins: 60, check: (s) => maxBond(s) >= 3 },
];
