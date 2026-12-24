/**
 * マスタデータ定義（科目・定期考査・相棒24種・実績・脳科学ガイド・タイマー設定）
 */

export const DEFAULT_SUBJECTS = [
  { id: "math_a", name: "数学α", color: "#2B6CB0" },
  { id: "math_b", name: "数学β", color: "#3182CE" },
  { id: "english", name: "英語", color: "#D95B43" },
  { id: "sci_1", name: "理科1", color: "#1E6B52" },
  { id: "sci_2", name: "理科2", color: "#2F855A" },
  { id: "modern_jp", name: "現代文", color: "#B57311" },
  { id: "classic_jp", name: "古典", color: "#9B4D6F" },
  { id: "social", name: "社会", color: "#7C5E3B" },
];

export const SUBJECT_PALETTE = [
  "#2B6CB0", "#3182CE", "#D95B43", "#1E6B52",
  "#2F855A", "#B57311", "#9B4D6F", "#7C5E3B",
  "#4C6B8A", "#C05621", "#2C7A7B", "#6B5B95",
];

export const DEFAULT_EXAMS = [
  { id: "exam_1", name: "1学期中間考査", date: "", reflection: "", scores: {}, rewardClaimed: false },
  { id: "exam_2", name: "1学期期末考査", date: "", reflection: "", scores: {}, rewardClaimed: false },
  { id: "exam_3", name: "2学期中間考査", date: "", reflection: "", scores: {}, rewardClaimed: false },
  { id: "exam_4", name: "2学期期末考査", date: "", reflection: "", scores: {}, rewardClaimed: false },
  { id: "exam_5", name: "学年末考査", date: "", reflection: "", scores: {}, rewardClaimed: false },
];

export const TIMER_MODES = {
  ignite: {
    id: "ignite",
    label: "2分スタート",
    focusMin: 2,
    breakMin: 0,
    exp: 15,
    coins: 12,
    bossDmg: 6,
    desc: "作業興奮モード：まずは机に向かうだけでOK！",
  },
  light: {
    id: "light",
    label: "10分ライト",
    focusMin: 10,
    breakMin: 2,
    exp: 24,
    coins: 16,
    bossDmg: 10,
    desc: "短い成功体験を積むスモールステップモード",
  },
  pomodoro: {
    id: "pomodoro",
    label: "25分標準",
    focusMin: 25,
    breakMin: 5,
    exp: 45,
    coins: 28,
    bossDmg: 25,
    desc: "脳科学ポモドーロ：25分集中＋5分休憩の黄金サイクル",
  },
  deep: {
    id: "deep",
    label: "50分ディープ",
    focusMin: 50,
    breakMin: 10,
    exp: 95,
    coins: 60,
    bossDmg: 50,
    desc: "考査前や長文演習に最適なじっくり集中モード",
  },
};

export const BRAIN_BREAK_TIPS = [
  {
    title: "👀 目を閉じて「ぼーっと」しよう（DMN活用）",
    body: "5分休憩でスマホを見ると脳が休まりません。目を閉じるか遠くを眺めると、デフォルトモードネットワークが働いてさっき学んだ内容が整理されます。",
  },
  {
    title: "💧 コップ1杯の水を飲もう",
    body: "脳の約75%は水分です。軽い脱水でも集中力や記憶力が落ちます。一口水を飲むだけで次のセットの立ち上がりが軽くなります。",
  },
  {
    title: "🙆 立ち上がって肩と背中を伸ばそう",
    body: "1分だけでも立ち上がってストレッチすると脳への血流がアップ。眠気予防と記憶の定着に効果的です。",
  },
  {
    title: "🌬️ 4秒吸って・8秒吐く深呼吸を3回",
    body: "長めに息を吐くと副交感神経が働き、焦りやストレスがリセットされます。次の25分にすっきり入れます。",
  },
  {
    title: "🧠 さっきやったことを3つだけ頭で思い出す",
    body: "ノートを見ずに10秒だけ思い出す「アクティブリコール」を挟むと、記憶の定着率が大きく上がります。",
  },
];

export const FORGETTING_INTERVALS = [1, 3, 7, 14]; // days

export const HERO_TITLES = [
  { minLevel: 1, title: "見習い冒険者" },
  { minLevel: 3, title: "はじめの一歩の旅人" },
  { minLevel: 5, title: "習慣のレンジャー" },
  { minLevel: 8, title: "集中のアルケミスト" },
  { minLevel: 12, title: "計画のナビゲーター" },
  { minLevel: 16, title: "知識のナイト" },
  { minLevel: 21, title: "記憶のマスター" },
  { minLevel: 27, title: "星詠みの賢者" },
  { minLevel: 35, title: "伝説のグランドスカラー" },
];

export const WEEKLY_BOSSES = [
  { id: "sloth", name: "あとまわしスライム", color: "#5FA88E", accent: "#E9A944", line: "「あと5分スマホ見たらやろう…」とささやく魔物" },
  { id: "fog", name: "もやもやクラウド", color: "#6A8CAF", accent: "#D95B43", line: "「何から手をつければいいかわからない…」を広げる霧" },
  { id: "drowsy", name: "ねむけゴーレム", color: "#8E7B64", accent: "#EBAE44", line: "放課後と食後にあらわれる巨大なまぶたの番人" },
  { id: "scroll", name: "無限スクロール鳥", color: "#C76D52", accent: "#3B82A6", line: "気づくと30分溶かしてくるキラキラの怪鳥" },
];

export const STUDY_STYLES = {
  gentle: {
    id: "gentle",
    label: "まずは少しずつモード",
    weeklyMinutes: 90,
    missions: [
      { title: "2分だけ机に向かってスタートを押す", difficulty: 1, subjectId: "all" },
      { title: "今日の予定を1つだけ決める", difficulty: 1, subjectId: "all" },
      { title: "英単語またはワークを5分だけ見る", difficulty: 2, subjectId: "english" },
    ],
  },
  steady: {
    id: "steady",
    label: "毎日コツコツモード",
    weeklyMinutes: 240,
    missions: [
      { title: "25分ポモドーロを1セット完了する", difficulty: 2, subjectId: "all" },
      { title: "忘却曲線の復習またはノート見直しをする", difficulty: 1, subjectId: "all" },
      { title: "数学α/βの問題を3問解く", difficulty: 2, subjectId: "math_a" },
      { title: "明日の勉強予定を1つ入れておく", difficulty: 1, subjectId: "all" },
    ],
  },
  challenge: {
    id: "challenge",
    label: "しっかり挑戦モード",
    weeklyMinutes: 480,
    missions: [
      { title: "25分ポモドーロを2セット以上完了する", difficulty: 3, subjectId: "all" },
      { title: "英語の音読または単語テストを15分やる", difficulty: 2, subjectId: "english" },
      { title: "数学の演習問題を5問解いて解き直す", difficulty: 3, subjectId: "math_a" },
      { title: "今日の振り返りと翌日の計画を更新する", difficulty: 1, subjectId: "all" },
    ],
  },
};

export const MISSION_PRESETS = [
  { title: "まず2分だけスタートボタンを押す", difficulty: 1, subjectId: "all" },
  { title: "教科書や問題集を机の上に開くだけ", difficulty: 1, subjectId: "all" },
  { title: "10分ライトモードを1回クリアする", difficulty: 1, subjectId: "all" },
  { title: "25分ポモドーロを1セット完了する", difficulty: 2, subjectId: "all" },
  { title: "英単語を10個声に出して読む", difficulty: 1, subjectId: "english" },
  { title: "数学αの例題を2問自力で解く", difficulty: 2, subjectId: "math_a" },
  { title: "数学βの公式を1つ確認して演習する", difficulty: 2, subjectId: "math_b" },
  { title: "理科の重要語句を5つチェックする", difficulty: 1, subjectId: "sci_1" },
  { title: "古典の単語・助動詞を5分だけ見直す", difficulty: 1, subjectId: "classic_jp" },
  { title: "社会の一問一答を1ページ進める", difficulty: 2, subjectId: "social" },
  { title: "今日の復習クエストを1件クリアする", difficulty: 2, subjectId: "all" },
  { title: "25分ポモドーロを3セット達成する", difficulty: 3, subjectId: "all" },
];

export const IF_THEN_PRESETS = [
  { trigger: "帰宅して手を洗ったら", action: "机に座って2分スタートを押す" },
  { trigger: "夜ごはんを食べ終わったら", action: "英単語帳を5分だけ開く" },
  { trigger: "スマホを触りたくなったら", action: "まず10分ライトを1回だけやる" },
  { trigger: "朝起きて顔を洗ったら", action: "昨日の復習クエストを1件見る" },
];

export const DIFFICULTY_REWARDS = {
  1: { label: "★ミニ", exp: 15, coins: 12 },
  2: { label: "★★ふつう", exp: 28, coins: 22 },
  3: { label: "★★★チャレンジ", exp: 48, coins: 38 },
};

export { COMPANIONS } from "./companions.js";

export const STARTER_IDS = ["c01", "c02", "c03"];

export const ACHIEVEMENTS = [
  { id: "a_first_ignite", icon: "⚡", title: "はじめの一歩", desc: "はじめて勉強セッションを完了した", rewardCoins: 30, check: (s) => s.studyLogs.length >= 1 },
  { id: "a_2min_hero", icon: "🚀", title: "作業興奮マスター", desc: "2分スタートモードで勉強を始めた", rewardCoins: 25, check: (s) => s.studyLogs.some((l) => l.mode === "ignite") },
  { id: "a_pomo_1", icon: "🍅", title: "ポモドーロ入門", desc: "25分標準モードを1回完了した", rewardCoins: 35, check: (s) => s.studyLogs.some((l) => l.mode === "pomodoro") },
  { id: "a_pomo_5", icon: "🔥", title: "集中の達人", desc: "勉強セッションを累計5回完了した", rewardCoins: 50, check: (s) => s.studyLogs.length >= 5 },
  { id: "a_time_60", icon: "⏱️", title: "累計1時間突破", desc: "合計勉強時間が60分に到達", rewardCoins: 40, check: (s) => s.stats.totalMinutes >= 60 },
  { id: "a_time_300", icon: "🏔️", title: "累計5時間突破", desc: "合計勉強時間が300分に到達", rewardCoins: 80, check: (s) => s.stats.totalMinutes >= 300 },
  { id: "a_time_1000", icon: "👑", title: "学びの鉄人", desc: "合計勉強時間が1000分に到達", rewardCoins: 150, check: (s) => s.stats.totalMinutes >= 1000 },
  { id: "a_mission_1", icon: "✅", title: "初ミッション達成", desc: "デイリーミッションを初めてクリア", rewardCoins: 25, check: (s) => s.stats.missionsCompleted >= 1 },
  { id: "a_mission_10", icon: "🎯", title: "ミッションハンター", desc: "デイリーミッションを累計10回クリア", rewardCoins: 60, check: (s) => s.stats.missionsCompleted >= 10 },
  { id: "a_plan_3", icon: "📅", title: "自分の設計図", desc: "1週間スケジュールに予定を3つ以上作成", rewardCoins: 30, check: (s) => s.weeklyPlans.length >= 3 },
  { id: "a_ifthen_1", icon: "🧠", title: "習慣ハッカー", desc: "If-Thenルールを1つ以上設定した", rewardCoins: 25, check: (s) => s.ifThenRules.length >= 1 },
  { id: "a_review_1", icon: "🔁", title: "忘却曲線の攻略者", desc: "復習クエストを1回クリアした", rewardCoins: 35, check: (s) => s.stats.reviewsCompleted >= 1 },
  { id: "a_streak_3", icon: "🌱", title: "3日坊主を超えた！", desc: "3日連続で学習を記録した", rewardCoins: 50, check: (s) => s.streak.best >= 3 },
  { id: "a_streak_7", icon: "🌟", title: "1週間連続達成", desc: "7日連続で学習を記録した", rewardCoins: 100, check: (s) => s.streak.best >= 7 },
  { id: "a_exam_goal", icon: "📝", title: "考査への挑戦状", desc: "定期考査で5科目以上の目標点を入力", rewardCoins: 45, check: (s) => s.exams.some((ex) => Object.values(ex.scores || {}).filter((sc) => sc.target !== "" && sc.target != null).length >= 5) },
  { id: "a_dex_5", icon: "✨", title: "推し探しスタート", desc: "相棒図鑑を5種類以上あつめた", rewardCoins: 60, check: (s) => Object.keys(s.collection.owned || {}).length >= 5 },
  { id: "a_dex_30", icon: "📖", title: "図鑑マスター見習い", desc: "相棒図鑑を30種類以上あつめた", rewardCoins: 120, check: (s) => Object.keys(s.collection.owned || {}).length >= 30 },
  { id: "a_dex_75", icon: "💎", title: "図鑑ハーフコンプ！", desc: "相棒図鑑を75種類以上あつめた", rewardCoins: 250, check: (s) => Object.keys(s.collection.owned || {}).length >= 75 },
  { id: "a_dex_151", icon: "🏆", title: "151体完全コンプリート！", desc: "全151体の相棒と出会った伝説のコレクター", rewardCoins: 500, check: (s) => Object.keys(s.collection.owned || {}).length >= 151 },
];
