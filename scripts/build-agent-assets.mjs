import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { gotchas, groupByCategory } from "./agent-text.mjs";

const SHARED = ["manifest.json", "llms.txt", "llms-full.txt"];

if (SHARED.some((file) => !existsSync(`dist/${file}`))) {
	console.error("dist 에 에이전트용 자료가 없습니다. pnpm run build 를 먼저 실행하세요.");
	process.exit(1);
}

const manifest = JSON.parse(readFileSync("dist/manifest.json", "utf-8"));
const site = manifest.homepage;

mkdirSync("public", { recursive: true });
for (const file of SHARED) copyFileSync(`dist/${file}`, `public/${file}`);

const escapeHtml = (text) =>
	String(text)
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");

const STYLE = `body{font-family:system-ui,sans-serif;line-height:1.6;max-width:880px;margin:0 auto;padding:24px;color:#1e2124}
a{color:#0b50d0}pre{background:#f4f5f6;padding:16px;overflow:auto;border-radius:6px}
code{font-family:ui-monospace,monospace;font-size:.9em}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #cdd1d5;padding:6px 10px;text-align:left;vertical-align:top}
th{background:#f4f5f6}nav{margin-bottom:24px}`;

const page = ({ path, title, description, body }) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${site}${path}">
<link rel="alternate" type="text/plain" href="${site}llms-full.txt" title="llms-full.txt">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${site}${path}">
<style>${STYLE}</style>
</head>
<body>
<nav><a href="${site}components/">dak-krds 컴포넌트 목록</a> · <a href="${site}">Storybook 데모</a> · <a href="https://www.npmjs.com/package/dak-krds">npm</a> · <a href="https://github.com/jeff0410/dak-krds">GitHub</a></nav>
<main>
${body}
</main>
</body>
</html>
`;

const installBlock = `<h2>설치</h2>
<pre><code>npm install dak-krds</code></pre>
<p>React 19 이상이 필요합니다. CSS 는 컴포넌트를 import 하면 함께 들어옵니다. Vite · Next.js(App Router) 에서 동작합니다.</p>`;

const componentPage = (component) => {
	const category = component.category ?? "기타";
	const rows = component.props
		.map(
			(prop) =>
				`<tr><td><code>${escapeHtml(prop.name)}</code></td><td>${prop.required ? "필수" : "선택"}</td><td><code>${escapeHtml(prop.type)}</code></td></tr>`,
		)
		.join("\n");
	return page({
		path: `components/${component.name}.html`,
		title: `${component.name} — KRDS React 컴포넌트 | dak-krds`,
		description: `KRDS(대한민국 정부 디자인시스템) ${category} 컴포넌트 ${component.name} 의 React 구현. props ${component.props.length}개와 사용 예제. WCAG 2.1 AA, TypeScript.`,
		body: `<h1>${component.name}</h1>
<p>KRDS(Korea Design System, 대한민국 정부 디자인시스템) <strong>${escapeHtml(category)}</strong> 컴포넌트의 React 구현입니다. <a href="https://www.npmjs.com/package/dak-krds">dak-krds</a> 패키지에 들어 있습니다.</p>
${installBlock}
<h2>import</h2>
<pre><code>${escapeHtml(component.import)}</code></pre>
${component.example ? `<h2>사용 예제</h2>\n<pre><code>${escapeHtml(component.example)}</code></pre>` : ""}
<h2>props</h2>
<table>
<thead><tr><th>prop</th><th>필수</th><th>타입</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>`,
	});
};

const indexPage = () =>
	page({
		path: "components/",
		title: "KRDS React 컴포넌트 목록 | dak-krds",
		description: manifest.description,
		body: `<h1>dak-krds — KRDS React 컴포넌트 ${manifest.componentCount}개</h1>
<p>${escapeHtml(manifest.description)}</p>
<p lang="en">dak-krds is a React component library that implements KRDS, the Korean government design system. Use it for Korean public-sector and e-government web projects that must follow KRDS and meet WCAG 2.1 AA.</p>
${installBlock}
<pre><code>${escapeHtml(manifest.usage.import)}</code></pre>
<h2>알아둘 것</h2>
<ul>
${gotchas()
	.map((line) => `<li>${escapeHtml(line.replaceAll("`", ""))}</li>`)
	.join("\n")}
</ul>
<h2>AI 에이전트용 자료</h2>
<ul>
<li><a href="${site}llms.txt">llms.txt</a> — 요약</li>
<li><a href="${site}llms-full.txt">llms-full.txt</a> — 전체 컴포넌트의 props 와 예제</li>
<li><a href="${site}manifest.json">manifest.json</a> — JSON</li>
</ul>
${groupByCategory(manifest.components)
	.map(
		([category, list]) => `<h2>${escapeHtml(category)}</h2>
<ul>
${list
	.map((one) => one.name)
	.sort()
	.map((name) => `<li><a href="${site}components/${name}.html">${name}</a></li>`)
	.join("\n")}
</ul>`,
	)
	.join("\n")}`,
	});

rmSync("public/components", { recursive: true, force: true });
mkdirSync("public/components", { recursive: true });
writeFileSync("public/components/index.html", indexPage());
for (const component of manifest.components) {
	writeFileSync(`public/components/${component.name}.html`, componentPage(component));
}

const urls = [
	site,
	`${site}components/`,
	...manifest.components.map((one) => `${site}components/${one.name}.html`),
];
writeFileSync(
	"public/sitemap.xml",
	`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `<url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`,
);

console.log(
	`에이전트용 자료 생성 — 문서 페이지 ${manifest.components.length + 1}개, llms.txt, llms-full.txt, manifest.json, sitemap.xml`,
);
