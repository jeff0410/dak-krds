import { readFileSync } from "node:fs";

const { entries } = JSON.parse(
	readFileSync("storybook-static/index.json", "utf-8"),
) as { entries: Record<string, { id: string; name: string }> };

export function storyUrl(name: string) {
	const story = Object.values(entries).find((entry) => entry.name === name);
	if (!story) throw new Error(`스토리가 없다: ${name}`);
	return `/iframe.html?id=${story.id}&viewMode=story`;
}
