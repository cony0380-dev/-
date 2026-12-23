-- Cloudflare D1 (SQLite) schema for 《生存華語 Plus》

CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  stage TEXT NOT NULL,
  scene TEXT NOT NULL,
  title_th TEXT NOT NULL,
  lesson TEXT NOT NULL,
  standard_text TEXT NOT NULL,
  taiwan_spoken TEXT NOT NULL,
  chunks_json TEXT NOT NULL,
  quiz_distractors_th_json TEXT NOT NULL,
  tocfl_a2_tags_json TEXT NOT NULL,
  grammar_note_th TEXT,
  teochew_note TEXT,
  audio_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT NOT NULL,
  scenario_id TEXT NOT NULL,
  practiced INTEGER NOT NULL DEFAULT 0,
  mastered INTEGER NOT NULL DEFAULT 0,
  quiz_attempts INTEGER NOT NULL DEFAULT 0,
  quiz_correct INTEGER NOT NULL DEFAULT 0,
  steps_json TEXT NOT NULL DEFAULT '{}',
  slot_selections_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, scenario_id)
);

CREATE TABLE IF NOT EXISTS mistakes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  scenario_id TEXT NOT NULL,
  vocab TEXT NOT NULL,
  mistake_type TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  count INTEGER NOT NULL DEFAULT 1,
  tocfl_a2_tags_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mistakes_user ON mistakes (user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id TEXT PRIMARY KEY,
  entry_date TEXT NOT NULL DEFAULT '',
  dorm_address TEXT NOT NULL DEFAULT '桃園市中壢區中北路200號（中原大學）',
  checklist_done_ids_json TEXT NOT NULL DEFAULT '[]',
  icebreaker_done_ids_json TEXT NOT NULL DEFAULT '[]',
  packing_done_ids_json TEXT NOT NULL DEFAULT '[]',
  mood_logs_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
