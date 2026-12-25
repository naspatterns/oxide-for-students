# oXide TEI Editor의 산출물

- 판: 0.12.0
- 출처: https://github.com/naspatterns/oXide_TEI_Editor (GPL-3.0)
- 고친 곳: 없음

| 여기 | oXide에서 만드는 명령 |
| --- | --- |
| `vendor/oxide/validator/` | `npm run build:lib` |
| `public/oxide/` | `npm run build:embed` |

`SHA256SUMS`(이 폴더)와 `SHA256SUMS.embed`(`public/oxide`)로 그대로인지 확인할 수 있습니다. 단위 테스트도 이것을 확인합니다.

## 새 판으로 바꾸기

1. oXide에서 두 명령을 실행하고 두 폴더를 통째로 바꿉니다. `LICENSE.txt`와 `THIRD-PARTY-NOTICES.txt`도 함께 옮깁니다.
2. 두 확인 파일을 다시 만들고 이 글의 판 번호와 `build/plugins.ts`의 판 번호를 고칩니다.
3. 모든 테스트를 돌립니다. 풀이(`src/core/validation/explain.ts`)는 영어 메시지가 아니라 진단의 자료(`code`, `expectedElements` 등)를 읽습니다. 새 `code`가 생기면 `classify`에 더합니다. 모르는 `code`에는 oXide의 한국어 문장이 나옵니다.
