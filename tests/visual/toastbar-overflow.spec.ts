import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { settle } from "./settle";

const { entries } = JSON.parse(
	readFileSync("storybook-static/index.json", "utf-8"),
) as { entries: Record<string, { id: string; name: string }> };

const storyUrl = (name: string) => {
	const story = Object.values(entries).find((entry) => entry.name === name);
	return `/iframe.html?id=${story?.id}&viewMode=story`;
};

for (const width of [320, 390, 1280]) {
	test(`ToastBar 가 ${width}px 화면에서 부모를 넘치지 않는다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto(storyUrl("ToastBar — 긴 문자열"));
		await settle(page);

		const toasts = await page.locator("[data-toast-parent] > *").evaluateAll(
			(nodes) =>
				nodes.map((node) => ({
					outside:
						node.getBoundingClientRect().width -
						node.parentElement!.getBoundingClientRect().width,
					insideX: node.scrollWidth - node.clientWidth,
					insideY: node.scrollHeight - node.clientHeight,
				})),
		);

		expect(toasts).toHaveLength(4);
		for (const toast of toasts) {
			expect(toast.outside).toBeLessThanOrEqual(0.5);
			expect(toast.insideX).toBeLessThanOrEqual(0);
			expect(toast.insideY).toBeLessThanOrEqual(0);
		}
	});

	test(`서비스로 띄운 ToastBar 가 ${width}px 화면 안에 있다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto(storyUrl("ToastBar — 서비스로 띄우기"));

		const toasts = page.getByRole("alert");
		await toasts.first().waitFor();
		const boxes = await toasts.evaluateAll((nodes) =>
			nodes.map((node) => {
				const { left, right } = node.getBoundingClientRect();
				return { left, right };
			}),
		);

		for (const box of boxes) {
			expect(box.left).toBeGreaterThanOrEqual(0);
			expect(box.right).toBeLessThanOrEqual(width);
		}
	});
}
