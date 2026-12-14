import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const CLI = resolve(__dirname, "../../bin/dak-krds.mjs");
const run = (dir: string) => execFileSync("node", [CLI, "init", dir], { encoding: "utf-8" });
const count = (text: string, part: string) => text.split(part).length - 1;

describe("dak-krds init", () => {
	it("규칙 파일 네 개를 만든다", () => {
		const dir = mkdtempSync(join(tmpdir(), "dak-krds-"));
		run(dir);
		for (const file of [
			"AGENTS.md",
			"CLAUDE.md",
			".github/copilot-instructions.md",
			".cursor/rules/dak-krds.mdc",
		]) {
			expect(readFileSync(join(dir, file), "utf-8")).toContain("dak-krds");
		}
		expect(readFileSync(join(dir, ".cursor/rules/dak-krds.mdc"), "utf-8")).toMatch(/^---\n/);
	});

	it("기존 내용을 남기고, 다시 실행해도 구역이 하나다", () => {
		const dir = mkdtempSync(join(tmpdir(), "dak-krds-"));
		const path = join(dir, "AGENTS.md");
		writeFileSync(path, "# 우리 규칙\n\n들여쓰기는 탭.\n");
		run(dir);
		run(dir);
		writeFileSync(path, `${readFileSync(path, "utf-8")}\n## 뒤에 추가한 규칙\n`);
		run(dir);
		const result = readFileSync(path, "utf-8");
		expect(result).toContain("들여쓰기는 탭.");
		expect(result).toContain("## 뒤에 추가한 규칙");
		expect(count(result, "<!-- dak-krds:start -->")).toBe(1);
		expect(count(result, "<!-- dak-krds:end -->")).toBe(1);
	});
});
