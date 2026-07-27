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
			.map(
				(lesson) => `
			<a class="lesson-link" href="/practice.html?lesson=${encodeURIComponent(lesson.slug)}">
				<div class="meta">
					<span>${escapeHtml(lesson.level)}</span>
					<span>${lesson.word_count} words</span>
				</div>
				<h3>${escapeHtml(lesson.title)} <span class="title-it">· ${escapeHtml(lesson.title_it)}</span></h3>
				<p class="muted">${escapeHtml(lesson.description)}</p>
			</a>`,
			)
			.join("");
	} catch (error) {
		root.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
	}
}

loadLessons();

export { api, escapeHtml };
