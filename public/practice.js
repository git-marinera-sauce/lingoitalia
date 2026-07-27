import { api, escapeHtml } from "./app.js";
import {
	CHARACTERS,
	characterForLesson,
	characterSrc,
} from "./characters.js";

const stage = document.getElementById("card-stage");
const filter = document.getElementById("lesson-filter");
const reshuffle = document.getElementById("reshuffle");
const subtitle = document.getElementById("practice-subtitle");
const coach = document.getElementById("practice-coach");

let cards = [];
let index = 0;
let revealed = false;
let coachId = "leo";

function currentLesson() {
	const params = new URLSearchParams(location.search);
	return filter.value || params.get("lesson") || "";
}

function setCoach(pose, caption) {
	if (!coach) return;
	const character = CHARACTERS[coachId] || CHARACTERS.leo;
	coach.innerHTML = `
		<img src="${characterSrc(coachId, pose)}" alt="${character.name} ${pose}" width="72" height="72" decoding="async" />
		<p class="coach-caption">${escapeHtml(caption)}</p>
	`;
	coach.dataset.pose = pose;
}

async function hydrateLessonFilter() {
	const data = await api("/api/lessons");
	const selected = new URLSearchParams(location.search).get("lesson") || "";
	for (const lesson of data.lessons ?? []) {
		const option = document.createElement("option");
		option.value = lesson.slug;
		option.textContent = `${lesson.title} (${lesson.title_it})`;
		if (lesson.slug === selected) option.selected = true;
		filter.appendChild(option);
	}
}

function renderCard() {
	if (!cards.length) {
		setCoach("idle", "Pick another lesson and try again.");
		stage.innerHTML = `<p class="muted">No cards available for this lesson.</p>`;
		return;
	}
	if (index >= cards.length) {
		setCoach("celebrating", "Round complete — ben fatto!");
		stage.innerHTML = `
			<div class="flash-card">
				<p class="direction">Round complete</p>
				<p class="prompt">Ben fatto!</p>
				<p class="hint">You finished ${cards.length} cards with ${CHARACTERS[coachId].name}.</p>
				<div class="actions">
					<button type="button" class="btn primary" id="again">Practice again</button>
					<a class="btn ghost" href="/progress.html">View progress</a>
				</div>
			</div>`;
		document.getElementById("again")?.addEventListener("click", () => loadRound());
		return;
	}

	const card = cards[index];
	const direction =
		card.direction === "it-en" ? "Italian → English" : "English → Italian";

	if (!revealed) {
		setCoach("encouraging", "Take a breath — you’ve got this.");
	} else {
		setCoach("teaching", "Check the answer, then grade yourself.");
	}

	stage.innerHTML = `
		<div class="flash-card">
			<div class="round-meta">
				<p class="direction">${direction}</p>
				<p class="round-count">${index + 1} / ${cards.length}</p>
			</div>
			<p class="prompt">${escapeHtml(card.prompt)}</p>
			<p class="hint">${card.audioHint && !revealed ? `Hint: ${escapeHtml(card.audioHint)}` : "&nbsp;"}</p>
			${
				revealed
					? `<div class="answer">${escapeHtml(card.answer)}${
							card.example
								? `<div class="hint">${escapeHtml(card.example)}</div>`
								: ""
						}</div>`
					: ""
			}
			<div class="actions">
				${
					revealed
						? `
					<button type="button" class="btn good" data-grade="1">Got it</button>
					<button type="button" class="btn miss" data-grade="0">Missed it</button>
				`
						: `<button type="button" class="btn primary" id="reveal">Show answer</button>`
				}
			</div>
		</div>`;

	document.getElementById("reveal")?.addEventListener("click", () => {
		revealed = true;
		renderCard();
	});

	stage.querySelectorAll("[data-grade]").forEach((button) => {
		button.addEventListener("click", async () => {
			const correct = button.getAttribute("data-grade") === "1";
			setCoach(
				correct ? "celebrating" : "encouraging",
				correct ? "Ottimo!" : "No worry — try the next one.",
			);
			try {
				await api("/api/progress", {
					method: "POST",
					body: JSON.stringify({ wordId: card.wordId, correct }),
				});
			} catch {
				/* keep round moving even if progress write fails */
			}
			window.setTimeout(() => {
				index += 1;
				revealed = false;
				renderCard();
			}, correct ? 420 : 280);
		});
	});
}

async function loadRound() {
	stage.innerHTML = `<p class="muted">Loading cards…</p>`;
	const lesson = currentLesson();
	coachId = characterForLesson(lesson || "greetings");
	const query = new URLSearchParams({ limit: "8" });
	if (lesson) query.set("lesson", lesson);
	const data = await api(`/api/practice?${query}`);
	cards = data.cards ?? [];
	index = 0;
	revealed = false;
	subtitle.textContent = lesson
		? `${CHARACTERS[coachId].name} is coaching · ${filter.selectedOptions[0]?.textContent || lesson}`
		: `${CHARACTERS[coachId].name} is coaching a mixed round.`;
	setCoach("idle", "Ready when you are.");
	renderCard();
}

filter.addEventListener("change", () => {
	const value = filter.value;
	const url = new URL(location.href);
	if (value) url.searchParams.set("lesson", value);
	else url.searchParams.delete("lesson");
	history.replaceState({}, "", url);
	loadRound();
});

reshuffle.addEventListener("click", () => loadRound());

try {
	await hydrateLessonFilter();
	await loadRound();
} catch (error) {
	stage.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
}
