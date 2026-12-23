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

const CLOSE_INSET = { SmallModal: 16, MediumModal: 20, LargeModal: 16 };

for (const [name, inset] of Object.entries(CLOSE_INSET)) {
	test(`${name} 의 닫기 버튼이 오른쪽 여백 안에 있다`, async ({ page }) => {
		await page.goto(storyUrl(name));
		await settle(page);

		const modal = (await page.locator('[class*="_modalContainer_"]').boundingBox())!;
		const close = (await page.locator('[class*="_modalCloseButton_"]').boundingBox())!;
		expect(modal.x + modal.width - close.x - close.width).toBeCloseTo(inset, 0);
	});
}

for (const width of [320, 390]) {
	test(`DialogModal 이 ${width}px 화면에서 여백을 둔다`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto(storyUrl("DialogModal"));
		await settle(page);

		const box = (await page.locator('[class*="_modalContainerDialog_"]').boundingBox())!;
		expect(box.x).toBeCloseTo(30, 0);
		expect(box.width).toBeCloseTo(width - 60, 0);
	});
}
