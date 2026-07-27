-- LingoItalia schema: lessons, vocabulary, and learner progress

CREATE TABLE IF NOT EXISTS lessons (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	slug TEXT NOT NULL UNIQUE,
	title TEXT NOT NULL,
	title_it TEXT NOT NULL,
	description TEXT NOT NULL,
	level TEXT NOT NULL CHECK (level IN ('A1', 'A2', 'B1')),
	sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS words (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
	italian TEXT NOT NULL,
	english TEXT NOT NULL,
	example_it TEXT,
	example_en TEXT,
	part_of_speech TEXT,
	audio_hint TEXT
);

CREATE TABLE IF NOT EXISTS progress (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	learner_id TEXT NOT NULL,
	word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
	correct_count INTEGER NOT NULL DEFAULT 0,
	wrong_count INTEGER NOT NULL DEFAULT 0,
	last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
	UNIQUE (learner_id, word_id)
);

CREATE INDEX IF NOT EXISTS idx_words_lesson ON words(lesson_id);
CREATE INDEX IF NOT EXISTS idx_progress_learner ON progress(learner_id);
