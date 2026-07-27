import { api, escapeHtml } from "./app.js";

const summaryEl = document.getElementById("progress-summary");
const listEl = document.getElementById("progress-list");

try {
	const data = await api("/api/progress");
	const s = data.summary ?? {
		correct_total: 0,
		wrong_total: 0,
		words_practiced: 0,
	};

	summaryEl.innerHTML = `
		<div class="stat"><strong>${s.words_practiced}</strong><span>Words practiced</span></div>
		<div class="stat"><strong>${s.correct_total}</strong><span>Correct answers</span></div>
		<div class="stat"><strong>${s.wrong_total}</strong><span>Misses</span></div>
	`;

	if (!data.items?.length) {
		listEl.innerHTML = `<p class="muted">No practice yet. <a href="/practice.html">Start a round</a>.</p>`;
	} else {
		listEl.innerHTML = data.items
			.map(
				(item) => `
			<div class="progress-row">
				<div class="pair">${escapeHtml(item.italian)} <span>/ ${escapeHtml(item.english)}</span></div>
				<div class="scores">${item.correct_count}✓ · ${item.wrong_count}✗ · ${escapeHtml(item.lesson_slug)}</div>
			</div>`,
			)
			.join("");
	}
} catch (error) {
	listEl.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
}
