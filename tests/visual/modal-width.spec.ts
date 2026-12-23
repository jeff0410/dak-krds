import { expect, test } from "@playwright/test";
import { settle } from "./settle";
import { storyUrl } from "./storyUrl";

const FULL_WIDTH = { SmallModal: 400, MediumModal: 800, LargeModal: 1200 };

for (const [name, fullWidth] of Object.entries(FULL_WIDTH)) {
	for (const width of [320, 390, 1280]) {
		test(`${name} 이 ${width}px 화면에서 잘리지 않는다`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto(storyUrl(name));
			await settle(page);

			const modal = page.locator('[class*="_modalContainer_"]');
			if ((await modal.count()) === 0) {
				await page.getByRole("button").first().click();
			}
			await modal.waitFor();

			const box = (await modal.boundingBox())!;
			const expected = Math.min(fullWidth, width - 60);
			expect(box.width).toBeCloseTo(expected, 0);
			expect(box.x).toBeCloseTo((width - expected) / 2, 0);

			for (const button of await modal.getByRole("button").all()) {
				const { x, width: buttonWidth } = (await button.boundingBox())!;
				expect(x).toBeGreaterThanOrEqual(box.x);
				expect(x + buttonWidth).toBeLessThanOrEqual(box.x + box.width + 0.5);
			}
		});
	}
}
