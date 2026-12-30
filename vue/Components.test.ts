import { afterEach, expect, it } from "vitest";
import { createApp, createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import {
	Badge, Body, Button, Checkbox, Disclosure, Heading, Label, RadioButton,
	Select, Spinner, Switch, TextArea, TextInput, VisuallyHidden,
} from "./src";

const host = document.createElement("div");
document.body.append(host);
let app: ReturnType<typeof createApp>;

afterEach(() => app?.unmount());

it("한글 조합 완료 후에만 모델을 갱신하고 외부 변경을 반영한다", async () => {
	const value = ref("");
	app = createApp(() => h(TextInput, {
		label: "이름", modelValue: value.value, error: "필수",
		"onUpdate:modelValue": (next: string) => { value.value = next; },
	}));
	app.mount(host);
	const input = host.querySelector("input")!;
	expect(host.querySelector("label")!.control).toBe(input);
	expect(input.getAttribute("aria-describedby")).toBe(host.querySelector("[role=alert]")!.id);
	input.dispatchEvent(new Event("compositionstart"));
	input.value = "김";
	input.dispatchEvent(new Event("input"));
	expect(value.value).toBe("");
	input.dispatchEvent(new Event("compositionend"));
	expect(value.value).toBe("김");
	value.value = "이";
	await nextTick();
	expect(input.value).toBe("이");
});

it("선택과 입력 결과를 전달하고 중복 id를 만들지 않는다", async () => {
	const results: (string | boolean)[] = [];
	const field = { label: "선택", "onUpdate:modelValue": (value: string | boolean) => results.push(value) };
	app = createApp(() => [
		h(Checkbox, field), h(Switch, field),
		h(RadioButton, { ...field, name: "group", value: "a" }),
		h(Select, { ...field, options: [{ label: "나", value: "b" }] }),
		h(TextArea, field),
	]);
	app.mount(host);
	const labels = [...host.querySelectorAll("label")];
	expect(new Set(labels.map(item => item.control?.id)).size).toBe(5);
	labels.slice(0, 3).forEach(item => item.click());
	const select = host.querySelector("select")!;
	select.value = "b";
	select.dispatchEvent(new Event("change"));
	const area = host.querySelector("textarea")!;
	area.value = "내용";
	area.dispatchEvent(new Event("input"));
	await nextTick();
	expect(results).toEqual([true, true, "a", "b", "내용"]);
});

it("로딩 중 클릭을 막고 펼침 상태와 연결 대상을 동기화한다", async () => {
	let clicks = 0;
	app = createApp(() => [
		h(Button, { loading: true, label: "저장", onClick: () => clicks++ }),
		h(Disclosure, { title: "안내" }, () => "내용"),
	]);
	app.mount(host);
	const [save, trigger] = host.querySelectorAll("button");
	expect(save.type).toBe("button");
	save.click();
	expect(clicks).toBe(0);
	const panel = document.getElementById(trigger.getAttribute("aria-controls")!)!;
	expect(panel.hidden).toBe(true);
	trigger.click();
	await nextTick();
	expect(panel.hidden).toBe(false);
	expect(trigger.getAttribute("aria-expanded")).toBe("true");
});

it("서버에서도 슬롯과 폼 값을 출력한다", async () => {
	const html = await renderToString(createSSRApp(() => [
		h(Heading, { size: 2 }, () => "제목"), h(Body, null, () => "본문"),
		h(Label, null, () => "이름"), h(Badge, { label: "완료" }),
		h(Spinner), h(VisuallyHidden, null, () => "설명"),
		h(TextInput, { label: "검색", modelValue: "문서" }),
	]));
	expect(html).toContain("<h2");
	for (const text of ["제목", "본문", "이름", "완료", "로딩 중", "설명", 'value="문서"']) {
		expect(html).toContain(text);
	}
});
