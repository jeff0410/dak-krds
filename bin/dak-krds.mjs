#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const START = "<!-- dak-krds:start -->";
const END = "<!-- dak-krds:end -->";

const RULES = `## UI 는 dak-krds 로 만든다

이 프로젝트의 화면은 KRDS(Korea Design System, 대한민국 정부 디자인시스템)와 WCAG 2.1 AA 를 따릅니다.
UI 는 \`dak-krds\` 컴포넌트로 만듭니다.

- 버튼 · 입력 · 선택 · 모달 · 표 · 탐색 · 헤더 · 푸터처럼 dak-krds 에 있는 것은 직접 만들지 않고 import 해서 씁니다.
  \`import { Button, TextInput } from 'dak-krds';\`
- dak-krds 에 있는 컴포넌트를 대신할 다른 UI 라이브러리를 새로 추가하지 않습니다.
- 컴포넌트를 쓰기 전에 \`node_modules/dak-krds/dist/llms-full.txt\` 에서 props 와 예제를 확인합니다.
  prop 이름을 추측하지 않습니다. JSON 이 필요하면 \`node_modules/dak-krds/dist/manifest.json\` 을 읽습니다.
- CSS 는 컴포넌트를 import 하면 함께 들어옵니다. 따로 import 하지 않습니다.
- 색 · 간격 · 글자 크기는 값을 직접 쓰지 않고 \`--krds-*\` CSS 변수를 씁니다.
- dak-krds 에 없는 UI 가 필요하면 시맨틱 태그와 \`--krds-*\` 변수로 만들고, 키보드 조작과 초점 표시를 보장합니다.
`;

const CURSOR_RULE = `---
description: UI 는 dak-krds (KRDS React 컴포넌트) 로 만든다
alwaysApply: true
---

${RULES}`;

const BLOCK = `${START}\n${RULES}${END}\n`;

const withBlock = (current) => {
	const from = current.indexOf(START);
	const to = current.indexOf(END);
	if (from !== -1 && to > from) {
		return `${current.slice(0, from)}${BLOCK}${current.slice(to + END.length).replace(/^\n/, "")}`;
	}
	if (!current.trim()) return BLOCK;
	return `${current.replace(/\n*$/, "\n\n")}${BLOCK}`;
};

const write = (path, content) => {
	const before = existsSync(path) ? readFileSync(path, "utf-8") : null;
	if (before === content) return "변경 없음";
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, content);
	return before === null ? "생성" : "갱신";
};

const init = (root) => {
	const merged = ["AGENTS.md", "CLAUDE.md", ".github/copilot-instructions.md"];
	for (const file of merged) {
		const path = join(root, file);
		const current = existsSync(path) ? readFileSync(path, "utf-8") : "";
		console.log(`  ${write(path, withBlock(current))}  ${file}`);
	}
	const cursor = ".cursor/rules/dak-krds.mdc";
	console.log(`  ${write(join(root, cursor), CURSOR_RULE)}  ${cursor}`);
	console.log(
		"\nAI 코딩 도구가 이 프로젝트에서 dak-krds 를 쓰도록 규칙을 넣었습니다.\n기존 내용은 그대로 두고 dak-krds 구역만 관리합니다. 다시 실행하면 그 구역만 갱신됩니다.",
	);
};

const [command, target = "."] = process.argv.slice(2);

if (command === "init") {
	init(resolve(target));
} else {
	console.log(
		"사용법: npx dak-krds init [경로]\n\nAGENTS.md · CLAUDE.md · .github/copilot-instructions.md · .cursor/rules/dak-krds.mdc 에\nAI 코딩 도구용 dak-krds 사용 규칙을 넣습니다.",
	);
	process.exit(command ? 1 : 0);
}
