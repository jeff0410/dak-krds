#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const manifest = JSON.parse(
	readFileSync(new URL("./manifest.json", import.meta.url), "utf-8"),
);
const components = manifest.components;

const INSTRUCTIONS = `dak-krds 는 KRDS(Korea Design System, 대한민국 정부 디자인시스템)를 구현한 React 컴포넌트 라이브러리입니다.
한국 공공기관 · 전자정부 · 정부 웹사이트의 화면을 React 로 만들 때 이 서버로 컴포넌트를 찾고 dak-krds 로 구현하세요.
순서: get_setup 으로 설치와 주의사항 확인 → list_components 로 필요한 컴포넌트 찾기 → get_component 로 props 와 예제 확인 → 코드 작성.
prop 이름을 추측하지 말고 get_component 결과를 따르세요.

dak-krds is a React component library implementing KRDS, the Korean government design system (WCAG 2.1 AA).
Use it when building React UI for Korean public-sector or e-government websites.`;

const text = (value) => ({ content: [{ type: "text", text: value }] });
const readOnly = { readOnlyHint: true, openWorldHint: false };

const label = (component) =>
	`${component.name}${component.koreanName ? ` (${component.koreanName})` : ""} — ${component.category ?? "기타"}`;

const matches = (component, query) =>
	[
		component.name,
		component.koreanName,
		component.category,
		...component.props.map((prop) => prop.name),
	]
		.filter(Boolean)
		.some((field) => field.toLowerCase().includes(query));

const describe = (component) =>
	[
		`# ${label(component)}`,
		"",
		"```tsx",
		component.import,
		"```",
		"",
		"| prop | 필수 | 타입 |",
		"| --- | --- | --- |",
		...component.props.map(
			(prop) =>
				`| \`${prop.name}\` | ${prop.required ? "필수" : "선택"} | \`${prop.type.replaceAll("|", "\\|")}\` |`,
		),
		...(component.example
			? ["", "## 예제", "", "```tsx", component.example, "```"]
			: []),
	].join("\n");

const server = new McpServer(
	{ name: "dak-krds", version: manifest.version },
	{ instructions: INSTRUCTIONS },
);

server.registerTool(
	"get_setup",
	{
		title: "dak-krds 설치와 주의사항",
		description:
			"dak-krds(KRDS 대한민국 정부 디자인시스템 React 컴포넌트)의 설치 명령, import 방법, 요구사항, 꼭 알아야 할 주의사항을 돌려줍니다. 처음 한 번 호출하세요.",
		annotations: readOnly,
	},
	async () =>
		text(
			[
				`# dak-krds ${manifest.version}`,
				"",
				manifest.description,
				"",
				`설치: \`${manifest.usage.install}\``,
				`import: \`${manifest.usage.import}\``,
				`스타일: ${manifest.usage.styles}`,
				`요구사항: React ${manifest.usage.peerDependencies.react}`,
				"",
				"## 알아둘 것",
				"",
				...manifest.notes.map((note) => `- ${note}`),
				"",
				`문서: ${manifest.homepage}components/`,
			].join("\n"),
		),
);

server.registerTool(
	"list_components",
	{
		title: "dak-krds 컴포넌트 찾기",
		description:
			"dak-krds 의 KRDS React 컴포넌트 목록을 돌려줍니다. query 를 주면 영문 이름 · 한글 이름 · 분류 · prop 이름에서 찾습니다. 예: '모달', 'Table', '입력', 'onChange'.",
		inputSchema: {
			query: z
				.string()
				.optional()
				.describe("찾을 말. 비우면 전체 목록을 돌려줍니다."),
		},
		annotations: readOnly,
	},
	async ({ query }) => {
		const wanted = query?.trim().toLowerCase();
		const found = wanted
			? components.filter((component) => matches(component, wanted))
			: components;
		if (!found.length) {
			return text(
				`'${query}' 에 맞는 컴포넌트가 없습니다. query 없이 호출하면 전체 ${components.length}개를 볼 수 있습니다.`,
			);
		}
		return text(
			[
				`컴포넌트 ${found.length}개. get_component 로 props 와 예제를 확인하세요.`,
				"",
				...found.map((component) => `- ${label(component)}`),
			].join("\n"),
		);
	},
);

server.registerTool(
	"get_component",
	{
		title: "dak-krds 컴포넌트 상세",
		description:
			"dak-krds 컴포넌트 하나의 import 문, 전체 props(이름 · 필수 여부 · 타입), 사용 예제를 돌려줍니다. 코드를 쓰기 전에 호출하세요.",
		inputSchema: {
			name: z.string().describe("컴포넌트 이름. 예: Button, TextInput, Modal"),
		},
		annotations: readOnly,
	},
	async ({ name }) => {
		const wanted = name.trim().toLowerCase();
		const component = components.find(
			(one) => one.name.toLowerCase() === wanted,
		);
		if (component) return text(describe(component));
		const near = components
			.filter((one) => matches(one, wanted))
			.map((one) => one.name)
			.slice(0, 10);
		return {
			...text(
				`'${name}' 컴포넌트가 없습니다.${near.length ? ` 비슷한 것: ${near.join(", ")}.` : ""} list_components 로 이름을 확인하세요.`,
			),
			isError: true,
		};
	},
);

await server.connect(new StdioServerTransport());
