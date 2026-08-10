# Aliens on Air 에셋 출처 대장

## 목적

이 문서는 게임에 사용되는 AI 생성·AI 보조 에셋과 외부 참조 자료의 제작
출처, 권리 상태와 후편집 내역을 추적한다. 런타임에 포함되는 최종 에셋뿐
아니라 최종 결과 제작에 직접 사용한 입력 자료도 기록 대상이다.

## 라이선스 원칙

- ChatGPT Images로 만든 결과물은 적용 가능한 법률상 보호되는 범위에서
  [`CONTENT_LICENSE.md`](../CONTENT_LICENSE.md)의 프로젝트 콘텐츠 라이선스를 따른다.
- 제작자는 `haha9430`, 생성 도구는 `ChatGPT Images`처럼 서로 분리해 기록한다.
- OpenAI 또는 생성 도구 제공자를 저작자, 공동 제작자나 프로젝트 후원자로 표시하지 않는다.
- 제3자 이미지, 폰트, 텍스처와 오디오는 원본 라이선스와 사용 허가를 별도로 기록한다.
- 권리 상태가 불명확한 자료는 `public/assets`에 배포하지 않는다.
- AI 생성 사실을 숨기거나 사람이 전부 직접 제작한 것으로 표시하지 않는다.

## 파일 보관 규칙

```text
art-source/generated/chatgpt/  생성 직후 원본과 메타데이터
art-source/exports/            편집과 검수를 마친 출력 후보
public/assets/                 게임에서 사용하는 승인된 최종 에셋
art-source/references/         생성 입력으로 사용한 참조 자료
```

- 생성 직후 원본은 가능한 경우 C2PA 등 출처 메타데이터가 유지된 상태로 보관한다.
- 최종 파일과 원본 파일의 SHA-256 해시를 기록한다.
- 프롬프트 전체를 공개하기 어려우면 저장소 내부 프롬프트 파일 경로나 비공개 기록 ID를 남긴다.
- 편집, 크롭, 색상 보정, 합성, 배경 제거와 수작업 리터칭 내역을 구체적으로 기록한다.

## 등록된 최종 에셋

아래 에셋은 프로젝트 소유자가 제공하고 이번 MVP 런타임 사용을 승인한 파일이다. 생성일·개별 생성 기록이 저장소에 없는 항목은 임의로 추정하지 않고 `기존 프로젝트 제공 원본`으로 기록한다. 캐릭터와 게임 UI의 런타임 복사본은 `npm run check:assets`에서 원본 SHA-256과 일치해야 한다.

| 에셋 ID | 최종 파일 | 출처 | 사람의 후편집 | 라이선스 | 상태 |
|---|---|---|---|---|---|
| character_originals_01_07 | `public/assets/characters/original/character_01.png`~`character_07.png` | `art-source/characters/references/` 프로젝트 제공 원본 | 없음, 바이트 동일 복사 | Project Content License — All Rights Reserved | 승인 |
| character_main_original | `public/assets/characters/original/character_main.png` | `art-source/characters/references/character_main.png` 프로젝트 제공 원본 | 없음, 바이트 동일 복사 | Project Content License — All Rights Reserved | 승인 |
| officehub_background | `public/assets/backgrounds/officehub/officehub_background.png` | `art-source/backgrounds/officehub/officehub_background.png` 프로젝트 제공 원본 | 런타임 배치용 복사 | Project Content License — All Rights Reserved | 승인 |
| game_ui_assets | `public/assets/ui/game/*.png` 42개 | `art-source/ui/generated/assets/*.png` 프로젝트 제공 생성 에셋 | 없음, 바이트 동일 복사 | Project Content License — All Rights Reserved | 승인 |
| title_backgrounds | `public/assets/ui/start/screen_start_background_01.png`, `screen_start_background_02.png` | 기존 프로젝트 제공 원본 | 없음 | Project Content License — All Rights Reserved | 승인 |
| prologue_13_cuts | `public/assets/cutscenes/prologue/1.png`~`13.png` | 기존 프로젝트 제공 원본 | 없음 | Project Content License — All Rights Reserved | 승인 |

## 신규 에셋 등록 템플릿

아래 행을 복사해 최종 에셋마다 한 줄씩 작성한다.

```markdown
| bg_office_rental_v01 | public/assets/backgrounds/bg_office_rental_v01.webp | ChatGPT Images | YYYY-MM-DD | 자체 제작 참조 또는 없음 | 크롭, 색상 보정, 소품 수정 | Project Content License — All Rights Reserved | 승인 |
```

에셋별 상세 정보가 필요한 경우 원본과 같은 이름의 JSON 메타데이터를 둔다.

```json
{
  "assetId": "bg_office_rental_v01",
  "finalFile": "public/assets/backgrounds/bg_office_rental_v01.webp",
  "sourceFile": "art-source/generated/chatgpt/bg_office_rental_v01.png",
  "origin": {
    "service": "ChatGPT Images",
    "generatedAt": "YYYY-MM-DD",
    "creator": "haha9430"
  },
  "promptRecord": "art-source/prompts/backgrounds/bg_office_rental_v01.md",
  "inputReferences": [],
  "humanEdits": [
    "crop",
    "color correction"
  ],
  "sha256": {
    "source": "",
    "final": ""
  },
  "license": "Aliens on Air Project Content License — All Rights Reserved",
  "aiGenerated": true,
  "approvedBy": "haha9430"
}
```

## 게임 및 배포 크레딧 문구

AI 생성 에셋을 실제 배포본에 포함하기 시작하면 크레딧에 다음과 같이 표시한다.

```text
Selected visual assets created with ChatGPT Images.
Art direction, selection, editing, and integration by haha9430.
```

한국어 표기가 필요한 경우 다음 문구를 사용한다.

```text
일부 시각 에셋은 ChatGPT Images로 생성했습니다.
아트 디렉션, 선별, 편집 및 게임 적용: haha9430
```

## 검수 체크리스트

- [ ] 생성 도구와 생성일을 기록했다.
- [ ] 원본 생성 파일을 보관했다.
- [ ] 입력 참조 자료의 출처와 사용 권한을 확인했다.
- [ ] 사람의 후편집 내역을 기록했다.
- [ ] 원본과 최종 파일의 해시를 기록했다.
- [ ] 최종 파일명과 에셋 ID가 에셋 가이드를 따른다.
- [ ] 이미지 안에 불필요한 문자, 로고 또는 워터마크가 없다.
- [ ] 실존 인물, 상표, 기존 캐릭터와 과도하게 유사하지 않은지 검토했다.
- [ ] 배포 라이선스와 크레딧 문구를 확인했다.
