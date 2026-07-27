import {
	env,
	createExecutionContext,
	waitOnExecutionContext,
	SELF,
} from "cloudflare:test";
import { describe, it, expect } from "vitest";
import worker from "../src/index";

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

describe("LingoItalia API", () => {
	it("health check", async () => {
		const request = new IncomingRequest("http://example.com/api/health");
		const ctx = createExecutionContext();
		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);
		expect(response.status).toBe(200);
		const body = await response.json<{ ok: boolean; service: string }>();
		expect(body.ok).toBe(true);
		expect(body.service).toBe("lingoitalia");
	});

	it("lists seeded lessons", async () => {
		const response = await SELF.fetch("https://example.com/api/lessons");
		expect(response.status).toBe(200);
		const body = await response.json<{
			lessons: Array<{ slug: string; word_count: number }>;
		}>();
		expect(body.lessons.length).toBeGreaterThanOrEqual(4);
		expect(body.lessons[0]?.slug).toBe("greetings");
		expect(body.lessons[0]?.word_count).toBeGreaterThan(0);
	});

	it("returns practice cards and records progress", async () => {
		const practice = await SELF.fetch(
			"https://example.com/api/practice?lesson=greetings&limit=2",
		);
		expect(practice.status).toBe(200);
		const practiceBody = await practice.json<{
			cards: Array<{ wordId: number; prompt: string; answer: string }>;
		}>();
		expect(practiceBody.cards.length).toBeGreaterThan(0);

		const wordId = practiceBody.cards[0].wordId;
		const cookie = practice.headers.get("set-cookie") ?? "";

		const progressResponse = await SELF.fetch(
			"https://example.com/api/progress",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					cookie: cookie.split(";")[0] ?? "",
				},
				body: JSON.stringify({ wordId, correct: true }),
			},
		);
		expect(progressResponse.status).toBe(200);
		const progressBody = await progressResponse.json<{
			ok: boolean;
			progress: { correct_count: number };
		}>();
		expect(progressBody.ok).toBe(true);
		expect(progressBody.progress.correct_count).toBeGreaterThanOrEqual(1);
	});
});
