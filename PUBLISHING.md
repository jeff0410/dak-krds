# NPM 배포 가이드

GitHub Release 를 발행하면 `.github/workflows/release.yml` 이 npm 에 자동 배포합니다.
로컬에서 `npm publish` 를 직접 실행하지 않습니다.

## 절차

1. 배포할 변경이 `main` 에 병합돼 있고, `package.json` 버전이 배포하려는 값인지 확인합니다.
   버전은 PR 마다 patch 가 1씩 오릅니다. ([AI_RULES 7](docs/AI_RULES.md#7-버전-자동-증가))
2. `CHANGELOG.md` 에 해당 버전 항목이 있는지 확인합니다.
3. GitHub 에서 Release 를 발행합니다. 태그는 `v<package.json version>` 입니다.

   ```bash
   gh release create v1.0.16 --target main --title v1.0.16 --notes-file notes.md
   ```

4. 워크플로가 태그와 버전 일치를 확인하고 typecheck · lint · test · build · 산출물 검증을 거쳐 배포합니다.

## 배포 확인

```bash
npm view dak-krds version
```

레지스트리 반영까지 몇 분 걸릴 수 있습니다.

## 알아둘 것

- 태그와 `package.json` 버전이 다르면 워크플로가 실패하고 배포되지 않습니다.
- 인증은 npm OIDC Trusted Publisher 입니다. `NPM_TOKEN` 을 만들거나 저장하지 않습니다.
- 워크플로 파일명 `release.yml` 은 npm 쪽 설정에 등록돼 있습니다. 이름을 바꾸면 npm 설정도 바꿔야 합니다.
- 배포 후에는 실제로 설치해 쓰는 앱에서 한 번 확인합니다. 저장소 안의 검사는 설치 경로를 지나지 않습니다.

자세한 규칙은 [docs/AI_RULES.md 8절](docs/AI_RULES.md#8-릴리즈--npm-배포)에 있습니다.
