import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Context } from "hono";

type Bindings = Env;

type LessonRow = {
	id: number;
	slug: string;
	title: string;
	title_it: string;
	description: string;
	level: string;
	sort_order: number;
	word_count: number;
};

type WordRow = {
	id: number;
	lesson_id: number;
	italian: string;
	english: string;
	example_it: string | null;
	example_en: string | null;
	part_of_speech: string | null;
	audio_hint: string | null;
};

type ProgressRow = {
	word_id: number;
	correct_count: number;
	wrong_count: number;
	last_seen_at: string;
	italian: string;
	english: string;
	lesson_slug: string;
};

const LEARNER_COOKIE = "li_learner";

const app = new Hono<{ Bindings: Bindings }>();

app.use("/api/*", cors());

function getOrCreateLearnerId(c: Context<{ Bindings: Bindings }>): {
	learnerId: string;
	setCookie: boolean;
} {
	const existing = c.req.header("Cookie")?.match(
		new RegExp(`(?:^|;\\s*)${LEARNER_COOKIE}=([^;]+)`),
	)?.[1];
	if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
		return { learnerId: existing, setCookie: false };
	}
	const learnerId = crypto.randomUUID().replace(/-/g, "");
	return { learnerId, setCookie: true };
}

function withLearnerCookie(
	response: Response,
	learnerId: string,
	setCookie: boolean,
): Response {
	if (!setCookie) return response;
	const headers = new Headers(response.headers);
	headers.append(
		"Set-Cookie",
		`${LEARNER_COOKIE}=${learnerId}; Path=/; Max-Age=31536000; SameSite=Lax`,
	);
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

app.get("/api/health", (c) =>
	c.json({ ok: true, service: "lingoitalia", version: "0.1.0" }),
);

app.get("/api/lessons", async (c) => {
	const { learnerId, setCookie } = getOrCreateLearnerId(c);
	const { results } = await c.env.DB.prepare(
		`SELECT l.*,
			(SELECT COUNT(*) FROM words w WHERE w.lesson_id = l.id) AS word_count
		 FROM lessons l
		 ORDER BY l.sort_order ASC`,
	).all<LessonRow>();

	const response = c.json({ learnerId, lessons: results ?? [] });
	return withLearnerCookie(response, learnerId, setCookie);
});

app.get("/api/lessons/:slug", async (c) => {
	const slug = c.req.param("slug");
	const { learnerId, setCookie } = getOrCreateLearnerId(c);

	const lesson = await c.env.DB.prepare(
		`SELECT * FROM lessons WHERE slug = ?`,
	)
		.bind(slug)
		.first<LessonRow>();

	if (!lesson) {
		return c.json({ error: "Lesson not found" }, 404);
	}

	const { results: words } = await c.env.DB.prepare(
		`SELECT * FROM words WHERE lesson_id = ? ORDER BY id ASC`,
	)
		.bind(lesson.id)
		.all<WordRow>();

	const response = c.json({ learnerId, lesson, words: words ?? [] });
	return withLearnerCookie(response, learnerId, setCookie);
});

app.get("/api/practice", async (c) => {
	const slug = c.req.query("lesson");
	const limit = Math.min(Number(c.req.query("limit") ?? 8), 20);
	const { learnerId, setCookie } = getOrCreateLearnerId(c);

	let sql = `
		SELECT w.*, l.slug AS lesson_slug, l.title AS lesson_title
		FROM words w
		JOIN lessons l ON l.id = w.lesson_id
	`;
	const binds: (string | number)[] = [];

	if (slug) {
		sql += ` WHERE l.slug = ?`;
		binds.push(slug);
	}

	sql += ` ORDER BY RANDOM() LIMIT ?`;
	binds.push(limit);

	const stmt = c.env.DB.prepare(sql);
	const { results } = await (binds.length
		? stmt.bind(...binds)
		: stmt
	).all<WordRow & { lesson_slug: string; lesson_title: string }>();

	const cards = (results ?? []).map((word) => {
		const promptItalian = Math.random() < 0.5;
		return {
			wordId: word.id,
			prompt: promptItalian ? word.italian : word.english,
			answer: promptItalian ? word.english : word.italian,
			direction: promptItalian ? "it-en" : "en-it",
			example: promptItalian ? word.example_it : word.example_en,
			audioHint: word.audio_hint,
			lessonSlug: word.lesson_slug,
			lessonTitle: word.lesson_title,
		};
	});

	const response = c.json({ learnerId, cards });
	return withLearnerCookie(response, learnerId, setCookie);
});

app.post("/api/progress", async (c) => {
	const { learnerId, setCookie } = getOrCreateLearnerId(c);
	let body: { wordId?: number; correct?: boolean };
	try {
		body = await c.req.json();
	} catch {
		return c.json({ error: "Invalid JSON body" }, 400);
	}

	const wordId = Number(body.wordId);
	if (!Number.isInteger(wordId) || wordId < 1) {
		return c.json({ error: "wordId is required" }, 400);
	}
	if (typeof body.correct !== "boolean") {
		return c.json({ error: "correct must be a boolean" }, 400);
	}

	const word = await c.env.DB.prepare(`SELECT id FROM words WHERE id = ?`)
		.bind(wordId)
		.first();
	if (!word) {
		return c.json({ error: "Word not found" }, 404);
	}

	const correctDelta = body.correct ? 1 : 0;
	const wrongDelta = body.correct ? 0 : 1;

	await c.env.DB.prepare(
		`INSERT INTO progress (learner_id, word_id, correct_count, wrong_count, last_seen_at)
		 VALUES (?, ?, ?, ?, datetime('now'))
		 ON CONFLICT(learner_id, word_id) DO UPDATE SET
			correct_count = correct_count + excluded.correct_count,
			wrong_count = wrong_count + excluded.wrong_count,
			last_seen_at = excluded.last_seen_at`,
	)
		.bind(learnerId, wordId, correctDelta, wrongDelta)
		.run();

	const row = await c.env.DB.prepare(
		`SELECT correct_count, wrong_count, last_seen_at
		 FROM progress WHERE learner_id = ? AND word_id = ?`,
	)
		.bind(learnerId, wordId)
		.first<{
			correct_count: number;
			wrong_count: number;
			last_seen_at: string;
		}>();

	const response = c.json({ ok: true, learnerId, progress: row });
	return withLearnerCookie(response, learnerId, setCookie);
});

app.get("/api/progress", async (c) => {
	const { learnerId, setCookie } = getOrCreateLearnerId(c);

	const { results } = await c.env.DB.prepare(
		`SELECT p.word_id, p.correct_count, p.wrong_count, p.last_seen_at,
			w.italian, w.english, l.slug AS lesson_slug
		 FROM progress p
		 JOIN words w ON w.id = p.word_id
		 JOIN lessons l ON l.id = w.lesson_id
		 WHERE p.learner_id = ?
		 ORDER BY p.last_seen_at DESC
		 LIMIT 100`,
	)
		.bind(learnerId)
		.all<ProgressRow>();

	const summary = await c.env.DB.prepare(
		`SELECT
			COALESCE(SUM(correct_count), 0) AS correct_total,
			COALESCE(SUM(wrong_count), 0) AS wrong_total,
			COUNT(*) AS words_practiced
		 FROM progress WHERE learner_id = ?`,
	)
		.bind(learnerId)
		.first<{
			correct_total: number;
			wrong_total: number;
			words_practiced: number;
		}>();

	const response = c.json({
		learnerId,
		summary: summary ?? {
			correct_total: 0,
			wrong_total: 0,
			words_practiced: 0,
		},
		items: results ?? [],
	});
	return withLearnerCookie(response, learnerId, setCookie);
});

app.notFound(async (c) => {
	if (c.req.path.startsWith("/api/")) {
		return c.json({ error: "Not found" }, 404);
	}
	return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
