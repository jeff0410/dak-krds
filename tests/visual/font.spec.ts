import { expect, test } from "@playwright/test";

test("Pretendard GOV 글꼴 파일을 불러온다", async ({ page }) => {
	await page.goto("/iframe.html?id=액션-·-선택-·-입력-개요--버튼&viewMode=story");
	await page.waitForSelector("#storybook-root button");

	const statuses = await page.evaluate(async () => {
		await document.fonts.ready;
		return [...document.fonts]
			.filter((face) => face.family.includes("Pretendard GOV"))
			.map((face) => face.status);
	});

	expect(statuses).toEqual(["loaded"]);
});
