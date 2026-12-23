/**
 * Study Quest サイト設定ファイル
 *
 * 【先生・管理者向けカスタマイズ】
 * CLASS_PASSCODE に文字列を設定すると、アプリを開く際に合言葉の入力が必要になります。
 * 空文字 "" のままにすると、リンクを知っている人は合言葉なしですぐ使えます。
 * 例: export const CLASS_PASSCODE = "koko1-2026";
 */
export const APP_CONFIG = {
  APP_NAME: "STUDY QUEST",
  APP_SUBTITLE: "高1のための学び冒険手帳",
  CLASS_PASSCODE: "",
  CLASS_PASSCODE_HINT: "先生から案内された合言葉を入力してください",
  STORAGE_KEY: "study_quest_v1_state",
};
