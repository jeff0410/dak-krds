# Vue 3 컴포넌트

`vue/src/index.ts`에서 Vue 전용 컴포넌트와 타입을 내보냅니다. React 구현과 시각적 기준을 맞추기 위해 `src/components`의 CSS Modules와 `src/styles/index.css`를 공유합니다. `vue/src/Fields.ts`에서는 텍스트 입력과 여러 줄 입력의 한글 조합 처리, 체크박스와 스위치의 불리언 모델 처리를 각각 공통화했습니다.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { TextInput } from "dak-krds-vue";
import "dak-krds-vue/styles.css";
const name = ref("");
</script>

<template>
  <TextInput v-model="name" label="이름" />
</template>
```

[사용법과 지원 목록](../../vue/README.md)을 참고하세요. 새 컴포넌트와 Props 타입은 Vue 진입점에 추가하고 `vue/Components.test.ts`에서 검증합니다. React 진입점과 의존성은 분리합니다.

루트에서 `pnpm run verify`로 두 패키지를 검사합니다. `pnpm run build:vue`는 `vue/dist`에 ES 모듈, 타입, CSS, 글꼴과 라이선스를 생성합니다. 배포 대상은 `vue`에서 만든 npm 팩입니다. 기존 React 릴리스 워크플로와 버전은 독립적입니다.
