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

/**
 * 24種類のコレクション相棒（すべてオリジナルSVGキャラクター）
 */
export const COMPANIONS = [
  // N (10)
  { id: "c01", name: "もふみみフクロウ", rarity: "N", species: "owl", primary: "#6D8B74", secondary: "#F2E5C6", accent: "#EBAE44", affinity: "全科目", desc: "夜の静かな机のそばでそっと見守る知恵の見習い。", quotes: ["まずは2分だけでOKホー！", "机に向かえただけで大勝利だホー！", "休憩もしっかりとるホー。"] },
  { id: "c02", name: "ポモドーロねこ", rarity: "N", species: "cat", primary: "#E07A5F", secondary: "#FDECD2", accent: "#2D6A4F", affinity: "集中", desc: "25分たつと「にゃー」と教えてくれるトマト色のねこ。", quotes: ["25分いっしょにがんばるにゃ！", "5分休憩はのび〜するにゃ。", "ちょっとずつで大丈夫にゃ！"] },
  { id: "c03", name: "おちつきカピバラ", rarity: "N", species: "capy", primary: "#B08968", secondary: "#EDE0D4", accent: "#52796F", affinity: "習慣", desc: "どんなに焦るテスト前でもマイペースを崩さない癒やし系。", quotes: ["あせらなくていいよ〜。1問ずついこう。", "深呼吸してから始めよう〜。", "できた分だけえらいよ〜。"] },
  { id: "c04", name: "あさかつペンギン", rarity: "N", species: "penguin", primary: "#3D5A80", secondary: "#F4F6F8", accent: "#EE9B00", affinity: "朝学習", desc: "早朝のひんやりした空気が大好きな計画派ペンギン。", quotes: ["今日も1歩ずつ前へすすもう！", "予定を1つ決めるとスッキリするよ！", "ナイスリズム！その調子！"] },
  { id: "c05", name: "ことばインコ", rarity: "N", species: "bird", primary: "#43AA8B", secondary: "#FEF9E7", accent: "#F3722C", affinity: "英語", desc: "英単語を声に出して読むと嬉しそうにまねするインコ。", quotes: ["声に出すと覚えやすいピヨ！", "1日5語でも1年で1800語ピヨ！", "くり返しがいちばんの魔法ピヨ！"] },
  { id: "c06", name: "けいさんコギツネ", rarity: "N", species: "fox", primary: "#D97B48", secondary: "#FFF3E0", accent: "#264653", affinity: "数学α", desc: "途中式をていねいに書くのが得意なきつねの子。", quotes: ["わからなくても1行だけ書いてみようコン！", "まちがえた問題こそ宝物だコン！", "解けるとスッキリするねコン！"] },
  { id: "c07", name: "ノートスライム", rarity: "N", species: "slime", primary: "#56A3A6", secondary: "#E3F6F5", accent: "#F4C768", affinity: "整理", desc: "ノートをまとめるたびにぷるぷる大きくなる精霊。", quotes: ["開いただけでもえらいぷる！", "今日のひとことメモ残そうぷる！", "コツコツが最強ぷる〜！"] },
  { id: "c08", name: "ふせんウサギ", rarity: "N", species: "rabbit", primary: "#E8A598", secondary: "#FFF5F2", accent: "#5C8068", affinity: "復習", desc: "大事なページにぴょんと飛び乗って目印になるウサギ。", quotes: ["忘れる前に思い出すのがコツぴょん！", "復習クエストを1個片づけようぴょん！", "小さなジャンプの積み重ねぴょん！"] },
  { id: "c09", name: "ちずハリネズミ", rarity: "N", species: "hedgehog", primary: "#8D6E63", secondary: "#F5EBDD", accent: "#2E7D62", affinity: "社会", desc: "歴史と地図のつながりを調べるのが好きな旅人。", quotes: ["流れでつながると面白いよ！", "一問一答を5問だけやってみよう！", "毎日少しずつの冒険だね！"] },
  { id: "c10", name: "しおりパンダ", rarity: "N", species: "panda", primary: "#2F3E46", secondary: "#FAF9F6", accent: "#D48B1B", affinity: "現代文", desc: "本を読むのが好きで、キーワードに線を引く達人。", quotes: ["まず見出しを読むだけでもOKだよ。", "ゆっくりペースで確実にいこう！", "今日もページをめくれたね！"] },

  // R (7)
  { id: "c11", name: "わかばドラゴン", rarity: "R", species: "dragon", primary: "#2D8A68", secondary: "#DCF5E7", accent: "#F2B138", affinity: "成長", desc: "勉強時間に応じてつばさが少しずつ育つ若き竜。", quotes: ["昨日より1分多くできたら進化だ！", "小さな火種から大きな炎になるぞ！", "今日のチャレンジ、応援してるぜ！"] },
  { id: "c12", name: "コンパスオオカミ", rarity: "R", species: "wolf", primary: "#4A6FA5", secondary: "#E6EEF8", accent: "#F4C768", affinity: "計画", desc: "1週間のスケジュールを見通して道しるべを示す狼。", quotes: ["無理のない計画が一番強い。", "今日やる1つに集中しよう！", "迷ったらスケジュールを見てみよう。"] },
  { id: "c13", name: "フラスコタヌキ", rarity: "R", species: "tanuki", primary: "#7F6A4F", secondary: "#F6EBD8", accent: "#3AAFA9", affinity: "理科1", desc: "「なぜ？」を実験で確かめるのが大好きな理科部員。", quotes: ["なんでだろう？と思ったら大チャンス！", "図を書いてみるとスッキリわかるよ！", "発見のワクワクを楽しもう！"] },
  { id: "c14", name: "みやびツバメ", rarity: "R", species: "bird", primary: "#7D4E7B", secondary: "#F7EAF6", accent: "#EBAE44", affinity: "古典", desc: "古文単語をリズムよく運んでくれる風雅なツバメ。", quotes: ["古典も短いリズムで覚えると楽しいよ！", "今日も軽やかに羽ばたこう！", "3日後の復習が効いてくるよ！"] },
  { id: "c15", name: "ギアリス", rarity: "R", species: "squirrel", primary: "#C87D32", secondary: "#FFF0D6", accent: "#2B6CB0", affinity: "数学β", desc: "ひらめきの歯車をカチッとかみ合わせる発明家リス。", quotes: ["図形や公式は手を動かすと見えてくるよ！", "1問解けたら自分をほめよう！", "ナイス集中！歯車が回ってきた！"] },
  { id: "c16", name: "ランプ精霊ルミ", rarity: "R", species: "spirit", primary: "#E09F3E", secondary: "#FFF6DC", accent: "#1E6B52", affinity: "夜学習", desc: "夜の勉強机をあたたかく照らしてくれる小さな灯り。", quotes: ["寝る前の10分暗記は記憶に残りやすいよ！", "やりすぎず、睡眠もしっかりね！", "あたたかい気持ちで続けよう。"] },
  { id: "c17", name: "ストリームカワウソ", rarity: "R", species: "otter", primary: "#4F8A8B", secondary: "#E4F4F4", accent: "#E07A5F", affinity: "理科2", desc: "集中モードの流れにすいすい乗るのが上手なカワウソ。", quotes: ["最初の2分を超えれば流れに乗れるよ！", "お水飲んでリフレッシュしよう！", "スイスイ進んでるね！"] },

  // SR (5)
  { id: "c18", name: "クロノグリフォン", rarity: "SR", species: "griffin", primary: "#B57311", secondary: "#FDF1D4", accent: "#1E6B52", affinity: "時間管理", desc: "25分と5分の時を司る気高き翼の守護者。", quotes: ["時間を味方につけた者が冒険を制す！", "ポモドーロの黄金律、見事だ！", "短い休憩こそ次の飛躍の翼になる。"] },
  { id: "c19", name: "あかつきキリン", rarity: "SR", species: "deer", primary: "#2E7D62", secondary: "#E3F6EE", accent: "#EBAE44", affinity: "目標達成", desc: "遠い未来の目標まで見渡す清らかな森の賢獣。", quotes: ["遠くの目標も、今日の小さな一歩から。", "定期考査の目標、きっと届くよ！", "自分のペースを信じよう。"] },
  { id: "c20", name: "アルケミーねこ魔導士", rarity: "SR", species: "cat", primary: "#2C5E7A", secondary: "#E7F1F8", accent: "#F2B138", affinity: "全科目", desc: "知識のかけらを黄金のひらめきに変える帽子のねこ。", quotes: ["わからなかったことがわかる瞬間、魔法みたいにゃ！", "復習は最強の錬金術だにゃ！", "コツコツ貯めた力が花開くにゃ！"] },
  { id: "c21", name: "オーロラキツネ", rarity: "SR", species: "fox", primary: "#3A8D82", secondary: "#E7FAF7", accent: "#E07A5F", affinity: "記憶定着", desc: "忘却曲線を越えた記憶を虹色に輝かせる神秘の狐。", quotes: ["思い出すたびに記憶の橋が強くなるよ。", "テスト本番でふっと思い出せるはず！", "美しい積み上げだね！"] },
  { id: "c22", name: "こだいフェニックス", rarity: "SR", species: "phoenix", primary: "#D95B43", secondary: "#FDEAE4", accent: "#F4C768", affinity: "リトライ", desc: "何度つまずいても何度でも立ち上がれる不死鳥。", quotes: ["昨日できなかった日があっても、今日から再開すればOK！", "失敗はレベルアップの経験値だ！", "さあ、もう一度羽ばたこう！"] },

  // SSR (2)
  { id: "c23", name: "ほしよみの古竜アストラ", rarity: "SSR", species: "dragon", primary: "#1A5344", secondary: "#FDF5DC", accent: "#F4C768", affinity: "伝説の集中", desc: "数多の学び手を見守り続けた星冠をいただく伝説の古竜。", quotes: ["よくぞここまで歩み続けた。君の努力は星のように消えない。", "小さくても毎日灯る光が、やがて世界を照らす。", "さあ、今日も新しい1ページを刻もう。"] },
  { id: "c24", name: "えいちのユニコーン・ルクス", rarity: "SSR", species: "unicorn", primary: "#C88A1E", secondary: "#FFF9E8", accent: "#298566", affinity: "全能の導き", desc: "黄金の角で迷いを払い、学ぶ楽しさを授ける奇跡の相棒。", quotes: ["勉強は、未来の自分を自由にする翼だよ。", "一歩ずつ進む君の姿が、一番かっこいい！", "どんな科目も、君となら楽しく乗り越えられる！"] },
];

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
  { id: "a_dex_5", icon: "✨", title: "相棒コレクター", desc: "相棒図鑑を5種類以上あつめた", rewardCoins: 60, check: (s) => Object.keys(s.collection.owned || {}).length >= 5 },
];
