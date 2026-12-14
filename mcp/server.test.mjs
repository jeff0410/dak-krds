import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "dak-krds-mcp-test", version: "0.0.0" });
const textOf = (result) => result.content.map((part) => part.text).join("\n");
const call = (name, args = {}) => client.callTool({ name, arguments: args });

before(async () => {
	await client.connect(
		new StdioClientTransport({
			command: process.execPath,
			args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
		}),
	);
});

after(() => client.close());

test("서버 안내문이 언제 쓰는지 말한다", () => {
	assert.match(client.getInstructions(), /KRDS/);
});

test("도구 세 개를 제공한다", async () => {
	const { tools } = await client.listTools();
	assert.deepEqual(tools.map((tool) => tool.name).sort(), [
		"get_component",
		"get_setup",
		"list_components",
	]);
});

test("get_setup 이 설치 명령과 주의사항을 준다", async () => {
	const setup = textOf(await call("get_setup"));
	assert.match(setup, /pnpm add dak-krds/);
	assert.match(setup, /setValue/);
});

test("list_components 가 한글 이름으로 찾는다", async () => {
	const all = textOf(await call("list_components"));
	assert.match(all, /- Button \(버튼\)/);
	const found = textOf(await call("list_components", { query: "아코디언" }));
	assert.match(found, /Accordion/);
	assert.doesNotMatch(found, /- Button/);
});

test("get_component 가 props 와 예제를 준다", async () => {
	const button = textOf(await call("get_component", { name: "button" }));
	assert.match(button, /import \{ Button \} from 'dak-krds'/);
	assert.match(button, /`variant`/);
	assert.match(button, /<Button/);
});

test("없는 컴포넌트는 오류와 함께 비슷한 이름을 준다", async () => {
	const result = await call("get_component", { name: "Modl" });
	assert.equal(result.isError, true);
	const near = await call("get_component", { name: "Input" });
	assert.match(textOf(near), /TextInput/);
});
