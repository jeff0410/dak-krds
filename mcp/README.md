# dak-krds-mcp

[dak-krds](https://www.npmjs.com/package/dak-krds) 의 MCP 서버입니다.
KRDS(Korea Design System, 대한민국 정부 디자인시스템) React 컴포넌트의 props 와 예제를 AI 코딩 도구에 제공합니다.

AI 가 공공기관 · 전자정부 웹사이트 화면을 만들 때 컴포넌트를 찾아보고, prop 을 추측하지 않고 실제 타입대로 쓰게 됩니다.

MCP server for dak-krds, a React component library implementing KRDS, the Korean government design system.

## 연결

### Claude Code

```bash
claude mcp add dak-krds -- npx -y dak-krds-mcp
```

### Cursor · Codex · 그 밖의 도구

MCP 설정 파일(`.cursor/mcp.json` · `.mcp.json` 등)에 추가합니다.

```json
{
  "mcpServers": {
    "dak-krds": {
      "command": "npx",
      "args": ["-y", "dak-krds-mcp"]
    }
  }
}
```

## 도구

| 도구 | 하는 일 |
| --- | --- |
| `get_setup` | 설치 명령 · import 방법 · 요구사항 · 주의사항 |
| `list_components` | 컴포넌트 목록. `query` 로 영문 이름 · 한글 이름 · 분류 · prop 이름 검색 |
| `get_component` | 컴포넌트 하나의 import 문 · 전체 props · 사용 예제 |

모두 읽기 전용입니다. 네트워크에 접속하지 않고 패키지에 들어 있는 자료만 돌려줍니다.

## 버전

`dak-krds` 와 같은 버전 번호를 씁니다. `dak-krds-mcp@1.0.21` 은 `dak-krds@1.0.21` 의 컴포넌트 정보를 담고 있습니다.

## 라이선스

MIT
