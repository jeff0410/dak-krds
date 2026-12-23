import { expect, test } from "@playwright/test";
import { storyUrl } from "./storyUrl";
import { settle } from "./settle";

for (const width of [320, 1280]) {
	test(`툴팁이 ${width}px 화면 가장자리에서 잘리지 않는다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto(storyUrl("툴팁 — 화면 가장자리"));
		await settle(page);

		const triggers = page.locator("[data-tooltip-edge]");
		await expect(triggers).toHaveCount(24);

		for (let index = 0; index < 24; index += 1) {
			const trigger = triggers.nth(index);
			await trigger.focus();
			const placement = await trigger.getAttribute("data-tooltip-edge");
			const tooltip = page.getByRole("tooltip");
			await expect(tooltip).toHaveCount(1);

			const box = (await tooltip.boundingBox())!;
			const target = (await trigger.boundingBox())!;
			const label = `${placement} ${index % 2 ? "끝" : "시작"}`;

			expect(box.x, label).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width, label).toBeLessThanOrEqual(width);

			const covers =
				box.x < target.x + target.width &&
				target.x < box.x + box.width &&
				box.y < target.y + target.height &&
				target.y < box.y + box.height;
			expect(covers, `${label} 이 대상을 가린다`).toBe(false);
		}
	});
}
