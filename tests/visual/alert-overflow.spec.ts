import { expect, test } from "@playwright/test";
import { settle } from "./settle";

const STORY = "/iframe.html?id=피드백-·-도움-·-모바일-개요--알림긴문자열&viewMode=story";

for (const width of [320, 390, 1280]) {
	test(`Alert 가 ${width}px 화면에서 부모를 넘치지 않는다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto(STORY);
		await settle(page);

		const alerts = await page.locator("[data-alert-parent] > *").evaluateAll(
			(nodes) =>
				nodes.map((node) => ({
					outside:
						node.getBoundingClientRect().width -
						node.parentElement!.getBoundingClientRect().width,
					inside: node.scrollWidth - node.clientWidth,
					icon: node.querySelector("svg")!.getBoundingClientRect().width,
				})),
		);

		expect(alerts).toHaveLength(8);
		for (const alert of alerts) {
			expect(alert.outside).toBeLessThanOrEqual(0.5);
			expect(alert.inside).toBeLessThanOrEqual(0);
			expect(alert.icon).toBe(24);
		}
	});
}
