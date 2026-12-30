# 공통화 문서 인덱스

이 프로젝트에서 공통화한 모든 것의 목록입니다.
리팩토링 / 개발 중 무언가를 공통화하면 **반드시 여기에 한 줄을 추가**하고, 상세 문서를 `docs/common/` 에 만듭니다. ([규칙 3](AI_RULES.md#3-공통화는-항상-md로-정리))

## 공통 컴포넌트

| 항목 | 경로 | 문서 |
| --- | --- | --- |
| Vue 3 컴포넌트와 공통 입력 처리 | `vue/src` | [Vue.md](common/Vue.md) |

## 공통 훅

| 항목 | 경로 | 문서 |
| --- | --- | --- |
| _(아직 없음)_ | | |

## 공통 유틸 / 타입

| 항목 | 경로 | 문서 |
| --- | --- | --- |
| 스토리 공용 자산 (data URI 이미지 · 영상 포스터) | `src/stories/assets.ts` | [VISUAL_REGRESSION.md](VISUAL_REGRESSION.md) |
| 에이전트용 문서 공용 문구 (`llms.txt` · `llms-full.txt` · 정적 문서 · MCP 서버가 함께 쓰는 소개 · 주의사항 · 분류) | `scripts/agent-text.mjs` | [README — AI 로 개발할 때](../README.md#ai-로-개발할-때) |
| 스토리 공용 레이아웃 클래스 (`.stack` `.row` `.panel` `.wide`) | `src/stories/stories.css` | [VISUAL_REGRESSION.md](VISUAL_REGRESSION.md) |

## 공통 스타일 / 토큰

| 항목 | 경로 | 문서 |
| --- | --- | --- |
| _(아직 없음)_ | | |

---

## 상세 문서 작성 템플릿

`docs/common/<주제>.md` 로 저장합니다.

```markdown
# <공통화 대상 이름>

## 무엇을
한 문장 요약.

## 어디에
- `src/...`

## 왜
합쳐진 중복 지점을 나열.
- `src/components/A/A.tsx` 의 ...
- `src/components/B/B.tsx` 의 ...

## 사용법
\`\`\`tsx
// 코드 예시
\`\`\`

## 주의사항
- 확장 시 지켜야 할 것
```
