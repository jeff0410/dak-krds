const GOTCHAS = [
	"입력 계열(TextInput · TextArea · NumberInput · PhoneInput)은 `onChange` 가 아니라 `value` + `setValue` 를 씁니다.",
	"입력 계열의 화면 레이블은 `label` 이 아니라 `title` 입니다. (`Select` 와 `Badge` 는 `label` 을 씁니다.)",
	"`TextInput` `TextArea` `Checkbox` 는 접근성을 위해 `id` 가 필수입니다.",
	"Next.js App Router 의 서버 컴포넌트에서 바로 import 할 수 있습니다. `\"use client\"` 를 직접 붙이지 않습니다.",
];

export const gotchas = () => GOTCHAS;

export const groupByCategory = (components) => {
	const groups = new Map();
	for (const component of components) {
		const key = component.category ?? "기타";
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key).push(component);
	}
	return [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
};

const intro = (manifest) => `# dak-krds

> ${manifest.description}

KRDS(Korea Design System, 대한민국 정부 디자인시스템)를 따르는 React 컴포넌트
라이브러리입니다. 공공 웹사이트 · 전자정부 서비스에서 KRDS 준수와 WCAG 2.1 AA
웹접근성이 필요할 때 사용합니다.

dak-krds is a React component library that implements KRDS, the Korean government
design system. Use it for Korean public-sector and e-government web projects that
must follow KRDS and meet WCAG 2.1 AA.

## 설치와 사용

\`\`\`bash
pnpm add dak-krds   # npm install dak-krds / yarn add dak-krds
\`\`\`

\`\`\`tsx
import { Button, TextInput } from 'dak-krds';
\`\`\`

CSS 는 컴포넌트를 import 하면 함께 들어옵니다. 별도 import 가 필요 없습니다.
전체를 한 번에 넣으려면 \`import 'dak-krds/styles.css';\` 를 씁니다.

요구사항 — React 19 이상 (peerDependency). Vite · Next.js(App Router 포함) 에서 동작합니다.

## 알아둘 것

${GOTCHAS.map((line) => `- ${line}`).join("\n")}
`;

export const llmsText = (manifest) => `${intro(manifest)}
## 기계가 읽는 자료

- 전체 컴포넌트의 props 와 예제를 한 파일로: <${manifest.homepage}llms-full.txt>
  설치 후에는 \`node_modules/dak-krds/dist/llms-full.txt\` 로도 읽을 수 있습니다.
- 컴포넌트 · props · 타입 · 예제 (JSON): <${manifest.homepage}manifest.json>
  설치 후에는 \`dak-krds/manifest.json\` 으로도 읽을 수 있습니다.
- 컴포넌트별 문서 페이지: <${manifest.homepage}components/>
- 컴포넌트 카탈로그 (Storybook): <${manifest.homepage}>

## 컴포넌트 ${manifest.componentCount}개

${groupByCategory(manifest.components)
	.map(
		([category, list]) =>
			`### ${category}\n\n${list
				.map((one) => one.name)
				.sort()
				.join(" · ")}\n`,
	)
	.join("\n")}
## 문서

- README: <https://github.com/jeff0410/dak-krds#readme>
- KRDS 구현 현황: <https://github.com/jeff0410/dak-krds/blob/main/docs/KRDS_COVERAGE.md>
- KRDS 원본: <https://www.krds.go.kr>
`;

const propRow = (prop) =>
	`| \`${prop.name}\` | ${prop.required ? "필수" : "선택"} | \`${prop.type.replaceAll("|", "\\|")}\` |`;

const componentSection = (component) =>
	[
		`## ${component.name}`,
		"",
		`분류: ${component.category ?? "기타"}`,
		"",
		"```tsx",
		component.import,
		"```",
		"",
		"| prop | 필수 | 타입 |",
		"| --- | --- | --- |",
		...component.props.map(propRow),
		...(component.example ? ["", "```tsx", component.example, "```"] : []),
		"",
	].join("\n");

export const llmsFullText = (manifest) =>
	`${intro(manifest)}\n# 컴포넌트 ${manifest.componentCount}개\n\n${manifest.components
		.map(componentSection)
		.join("\n")}`;
