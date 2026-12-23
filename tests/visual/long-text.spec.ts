import { expect, test } from "@playwright/test";
import { settle } from "./settle";
import { storyUrl } from "./storyUrl";

const WIDTH = 360;
const LONG_TEXT = `https://www.example.go.kr/${"a".repeat(90)}`;

const COLLAPSED = ["Disclosure", "ContextualHelp"];

const CASES: [component: string, story: string, classNames: string[]][] = [
	["CriticalAlerts", "긴급공지", ["message"]],
	["Snackbar", "스낵바", ["title", "description"]],
	["TextList", "텍스트목록", ["content"]],
	["StructuredList", "구조화목록", ["title", "term", "description"]],
	["Disclosure", "디스클로저", ["title", "panel"]],
	["ContextualHelp", "맥락적 도움말 — 배치 6종", ["title", "body"]],
	["TutorialPanel", "따라하기 패널 — 마지막 단계", ["title", "stepTitle", "content"]],
	["CoachMark · BottomSheet", "열린 상태 — 코치마크 · 바텀시트 · 스플래시", ["title", "instruction", "description"]],
	["AccessibleMedia", "접근가능한미디어", ["title", "description"]],
	["Footer", "푸터", ["contactValue", "copyright"]],
	["Identifier", "운영기관식별자", ["description"]],
	["InPageNavigation", "콘텐츠내탐색", ["header", "link"]],
	["Image", "이미지", ["caption"]],
	["FileUpload", "파일업로드", ["title", "description", "subDescription"]],
	["FileItem", "파일 업로드 — 첨부된 목록", ["fileNameLabel"]],
	["MTable", "MTable — 모바일 표", ["mTableItemContent"]],
	["MTable 빈 목록", "MTable — 데이터 없음", ["mTableEmpty"]],
	["DialogModal", "DialogModal — 조립형", ["dialogTitle", "modalContentDialog"]],
	["타이포그래피", "전체", ["heading", "body", "title", "display", "detail"]],
];

for (const [component, story, classNames] of CASES) {
	test(`${component} 의 긴 문자열이 넘치지 않는다`, async ({ page }) => {
		await page.setViewportSize({ width: WIDTH, height: 800 });
		await page.goto(storyUrl(story));
		await settle(page);
		if (COLLAPSED.includes(component)) {
			await page.locator('[aria-expanded="false"]').first().click();
		}

		for (const className of classNames) {
			const results = await page
				.locator(`[class*="_${className}_"]`)
				.evaluateAll((nodes, text) => {
					const visible = nodes.filter(
						(node) => node.getBoundingClientRect().width > 0,
					);
					for (const node of visible) {
						const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
						const first = walker.nextNode() as Text | null;
						if (first) first.data = text;
					}
					return visible.map((node) => {
						const range = document.createRange();
						range.selectNodeContents(node);
						const { left, right } = range.getBoundingClientRect();
						const parent = node.parentElement!.getBoundingClientRect();
						return { left, right, parentRight: parent.right };
					});
				}, LONG_TEXT);

			expect(results.length, `${className} 가 없다`).toBeGreaterThan(0);
			for (const { left, right, parentRight } of results) {
				expect(left, className).toBeGreaterThanOrEqual(0);
				expect(right, className).toBeLessThanOrEqual(WIDTH);
				expect(right, className).toBeLessThanOrEqual(parentRight + 0.5);
			}
		}
	});
}
