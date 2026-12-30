# dak-krds-vue

KRDS 기반 Vue 3.5 이상용 UI 컴포넌트입니다. React 없이 사용합니다. 첫 버전은 아래 14개 컴포넌트를 지원합니다.

```bash
npm install dak-krds-vue
```

앱 진입점에서 스타일을 한 번 불러오세요. 공통 색상 변수와 Pretendard GOV 글꼴이 포함됩니다.

```ts
import "dak-krds-vue/styles.css";
```

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Button, Checkbox, Disclosure, Heading, TextInput } from "dak-krds-vue";

const name = ref("");
const agreed = ref(false);
const saved = ref("");
</script>

<template>
  <Heading :size="2">신청 정보</Heading>
  <TextInput v-model="name" label="이름" autocomplete="name" />
  <Disclosure title="안내">이름과 동의 여부를 확인하세요.</Disclosure>
  <Checkbox v-model="agreed" label="확인했습니다" />
  <Button :disabled="!agreed || !name" @click="saved = name">확인</Button>
  <output v-if="saved">{{ saved }} 님, 확인했습니다.</output>
</template>
```

| 컴포넌트 | 사용법 |
| --- | --- |
| Button | 기본 슬롯 또는 label, variant, size, loading, loadingText, disabled, @click. type은 button으로 고정됩니다. |
| Spinner | size는 s, m, l 중 하나이며 label로 상태를 설명합니다. |
| TextInput, TextArea | 문자열 v-model, label, error. id를 생략하면 자동으로 연결합니다. |
| Checkbox, Switch | 불리언 v-model과 label을 사용합니다. |
| RadioButton | 같은 그룹에 동일한 name과 문자열 v-model을 지정하고 각 항목에 value와 label을 지정합니다. |
| Select | 문자열 v-model, label, options를 받습니다. 각 옵션은 value, label 및 선택적 disabled를 가집니다. |
| Disclosure | title과 기본 슬롯을 받습니다. v-model:open으로 상태를 제어할 수 있습니다. |
| Heading, Body | 기본 슬롯과 숫자 size를 받습니다. Heading은 1~5, Body는 1~2를 지원합니다. |
| Label | for로 입력 요소의 id를 연결합니다. |
| Badge | label 또는 기본 슬롯, variant, appearance를 사용합니다. |
| VisuallyHidden | 기본 슬롯의 텍스트를 화면 읽기 프로그램에 제공합니다. |

ES 모듈로 제공하며 각 컴포넌트의 Props 타입과 SelectOption을 패키지 루트에서 가져올 수 있습니다. HTML 태그와 이름이 겹칠 때는 `import { Body as KrdsBody } from "dak-krds-vue"`처럼 별칭을 사용하세요.
