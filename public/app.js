import {
	CHARACTERS,
	characterForLesson,
	characterSrc,
	mascotImg,
} from "./characters.js";

async function api(path, options = {}) {
	const response = await fetch(path, {
		credentials: "same-origin",
		headers: {
			Accept: "application/json",
			...(options.body ? { "Content-Type": "application/json" } : {}),
			...options.headers,
		},
		...options,
	});
	if (!response.ok) {
		const err = await response.json().catch(() => ({}));
		throw new Error(err.error || `Request failed (${response.status})`);
	}
	return response.json();
}

function escapeHtml(value) {
	return String(value)
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

async function loadLessons() {
	const root = document.getElementById("lesson-list");
	if (!root) return;
	try {
		const data = await api("/api/lessons");
		if (!data.lessons?.length) {
			root.innerHTML = `<p class="muted">No lessons yet.</p>`;
			return;
		}
		root.innerHTML = data.lessons
			.map((lesson) => {
				const id = characterForLesson(lesson.slug);
				const guide = CHARACTERS[id];
				return `
			<a class="lesson-link" href="/practice.html?lesson=${encodeURIComponent(lesson.slug)}">
				${mascotImg({
					id,
					pose: "idle",
					className: "lesson-mascot",
					width: 72,
					height: 72,
					alt: `${guide.name} guides ${lesson.title}`,
				})}
				<div class="lesson-copy">
					<div class="meta">
						<span>${escapeHtml(lesson.level)}</span>
						<span>${lesson.word_count} words</span>
						<span>Guide: ${escapeHtml(guide.name)}</span>
					</div>
					<h3>${escapeHtml(lesson.title)} <span class="title-it">· ${escapeHtml(lesson.title_it)}</span></h3>
					<p class="muted">${escapeHtml(lesson.description)}</p>
				</div>
			</a>`;
			})
			.join("");
	} catch (error) {
		root.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
	}
}

function renderCrew() {
	const root = document.getElementById("crew");
	if (!root) return;
	root.innerHTML = Object.values(CHARACTERS)
		.map(
			(c) => `
		<figure class="crew-card">
			<img src="${characterSrc(c.id, "idle")}" alt="${c.name} ${c.title}" width="160" height="160" decoding="async" />
			<figcaption>
				<strong>${c.name}</strong> ${c.title}
				<span>${c.blurb}</span>
			</figcaption>
		</figure>`,
		)
		.join("");
}

loadLessons();
renderCrew();

export { api, escapeHtml };
