/** Character roster cut from the animal asset sheet. */
export const CHARACTERS = {
	leo: {
		id: "leo",
		name: "Leo",
		title: "the Lion",
		blurb: "Your confident coach for first hellos.",
	},
	pip: {
		id: "pip",
		name: "Pip",
		title: "the Owl",
		blurb: "Keeps café phrases neat and memorable.",
	},
	coco: {
		id: "coco",
		name: "Coco",
		title: "the Monkey",
		blurb: "Makes numbers playful and sticky.",
	},
	bella: {
		id: "bella",
		name: "Bella",
		title: "the Rabbit",
		blurb: "Hops you through directions and travel.",
	},
	kiki: {
		id: "kiki",
		name: "Kiki",
		title: "the Koala",
		blurb: "Tracks your progress around the world.",
	},
};

export const LESSON_CHARACTERS = {
	greetings: "leo",
	cafe: "pip",
	numbers: "coco",
	travel: "bella",
};

export const POSES = ["idle", "encouraging", "celebrating", "teaching"];

export function characterSrc(id, pose = "idle") {
	const safePose = POSES.includes(pose) ? pose : "idle";
	const safeId = CHARACTERS[id] ? id : "leo";
	return `/characters/${safeId}-${safePose}.png`;
}

export function characterForLesson(slug) {
	return LESSON_CHARACTERS[slug] || "kiki";
}

export function mascotImg({
	id,
	pose = "idle",
	alt,
	className = "mascot",
	width = 220,
	height = 220,
} = {}) {
	const character = CHARACTERS[id] || CHARACTERS.leo;
	const label =
		alt ||
		`${character.name} ${character.title} — ${pose}`;
	return `<img
		class="${className}"
		src="${characterSrc(id, pose)}"
		alt="${label}"
		width="${width}"
		height="${height}"
		decoding="async"
		draggable="false"
	/>`;
}
