# 그래픽 에셋 제작 매니페스트

> 이 문서는 제작 예정 파일의 계약 목록이다. `미제작` 항목은 현재 파일이 존재한다는 뜻이 아니다.
> TypeScript runtime manifest는 실제 승인 에셋 준비 후 별도 작업에서 추가한다.

## 1. 기준 레퍼런스와 기존 승인 에셋

| Asset/ref key | 용도 | 경로 | 크기·알파 | 상태 | 런타임 사용 | 비고 |
|---|---|---|---|---|---|---|
| `ref_gdd_start_01` | 시작 화면 구도·조명·로고·메뉴 계층 | `art-source/references/gdd_start_reference_01.png` | 1672×941 RGB | 로컬 존재·Git 미추적 | 금지 | 이 PR에 복사하지 않음 |
| `ref_gdd_prologue_01` | 16컷 구도·감정 흐름 | `art-source/references/gdd_prologue_reference_01.png` | 1536×1024 RGB | 로컬 존재·Git 미추적 | 금지 | 한 장 크롭 금지 |
| `ref_gdd_officehub_ui_01` | Office HUD 정보 계층 | `art-source/references/gdd_officehub_ui_reference_01.png` | 1672×941 RGBA 컨테이너 | 로컬 존재·Git 미추적 | 금지 | UI 문구 재사용 금지 |
| `asset_officehub_background_01` | Office Hub 기준 배경 | `art-source/backgrounds/officehub/officehub_background.png` | 1672×941 RGBA 컨테이너 | 추적·승인 원본 | 승인 export만 | runtime 사본 별도 존재 |
| `ref_character_main_01` | 인간 주인공 원화 | `art-source/characters/references/character_main.png` | 1536×1024 RGBA | 로컬 존재·Git 미추적 | 금지 | 이 PR에 복사하지 않음 |
| `ref_character_01` | 외계인 01 원화 | `art-source/characters/references/character_01.png` | 1536×1024 RGBA | 추적 | 금지 | 제작 기준 |
| `ref_character_04` | 외계인 04 원화 | `art-source/characters/references/character_04.png` | 1536×1024 RGBA | 추적 | 금지 | 제작 기준 |
| `ref_character_05` | 외계인 05 원화 | `art-source/characters/references/character_05.png` | 1536×1024 RGBA | 추적 | 금지 | 제작 기준 |

## 2. 시작 화면

| Asset key | 용도 | Source | Runtime path | 크기 | 알파 | 상태 | Fallback |
|---|---|---|---|---:|:---:|---|---|
| `bg_start_main` | 시작 배경 | `art-source/start/background/bg_start_main_master.aseprite` | `public/assets/backgrounds/start/bg_start_main.png` | 1280×720 | 아니오 | 미제작 | 현재 CSS/기존 타이틀 배경 |
| `logo_aliens_on_air` | 브랜드 로고 | `art-source/start/branding/logo_aliens_on_air_master.aseprite` | `public/assets/ui/branding/logo_aliens_on_air.png` | 768×320 | 예 | 미제작 | React 텍스트 로고 |
| `character_main_start` | 시작 주인공 | `art-source/start/characters/character_main_start_master.aseprite` | `public/assets/protagonist/start/character_main_start.png` | 512×720 | 예 | 미제작 | 미표시/도형 |
| `character_01_start` | 시작 창립 멤버 | `art-source/start/characters/character_01_start_master.aseprite` | `public/assets/characters/start/character_01_start.png` | 512×720 | 예 | 미제작 | 미표시/도형 |
| `character_04_start` | 시작 창립 멤버 | `art-source/start/characters/character_04_start_master.aseprite` | `public/assets/characters/start/character_04_start.png` | 512×720 | 예 | 미제작 | 미표시/도형 |
| `character_05_start` | 시작 창립 멤버 | `art-source/start/characters/character_05_start_master.aseprite` | `public/assets/characters/start/character_05_start.png` | 512×720 | 예 | 미제작 | 미표시/도형 |
| `fx_start_floor_shadow` | 접지 그림자 | `art-source/start/fx/fx_start_floor_shadow_master.aseprite` | `public/assets/effects/start/fx_start_floor_shadow.png` | 1280×720 | 예 | 미제작 | CSS/Phaser ellipse |
| `fx_start_neon_overlay` | 네온 FX | `art-source/start/fx/fx_start_neon_overlay_master.aseprite` | `public/assets/effects/start/fx_start_neon_overlay.png` | 1280×720 | 예 | 미제작 | 없음 |
| `ui_icon_start` | 시작 아이콘 | `art-source/ui/icons/ui_icon_start_master.aseprite` | `public/assets/ui/icons/ui_icon_start.png` | 64×64 | 예 | 미제작 | CSS 삼각형 |
| `ui_icon_settings` | 설정 아이콘 | `art-source/ui/icons/ui_icon_settings_master.aseprite` | `public/assets/ui/icons/ui_icon_settings.png` | 64×64 | 예 | 미제작 | 문자/기본 아이콘 |
| `ui_icon_credits` | 크레딧 아이콘 | `art-source/ui/icons/ui_icon_credits_master.aseprite` | `public/assets/ui/icons/ui_icon_credits.png` | 64×64 | 예 | 미제작 | 문자/기본 아이콘 |

## 3. 프롤로그 Primary assets

| Asset key | 컷 | Runtime path | 크기 | 알파 | 상태 | Fallback |
|---|---:|---|---:|:---:|---|---|
| `bg_prologue_earth` | 1 | `public/assets/backgrounds/prologue/bg_prologue_earth.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_earth_fallback` |
| `bg_prologue_city_arrival` | 2 | `public/assets/backgrounds/prologue/bg_prologue_city_arrival.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_city_arrival_fallback` |
| `bg_prologue_silent_home` | 3 | `public/assets/backgrounds/prologue/bg_prologue_silent_home.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_silent_home_fallback` |
| `prop_prologue_no_comedy_sign` | 4 | `public/assets/props/prologue/prop_no_comedy_sign.png` | 512×512 | 예 | 미제작 | CSS 배경 변형 |
| `crowd_prologue_home_tired` | 5 | `public/assets/characters/prologue/crowd_prologue_home_tired.png` | 1280×720 | 예 | 미제작 | `home_crowd` silhouette |
| `bg_prologue_society_tired` | 6 | `public/assets/backgrounds/prologue/bg_prologue_society_tired.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_society_tired_fallback` |
| `bg_prologue_archive` | 7 | `public/assets/backgrounds/prologue/bg_prologue_archive.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_archive_fallback` |
| `bg_prologue_retired_room` | 8 | `public/assets/backgrounds/prologue/bg_prologue_retired_room.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_retired_room_fallback` |
| `bg_prologue_first_meeting` | 9 | `public/assets/backgrounds/prologue/bg_prologue_first_meeting.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_first_meeting_fallback` |
| `group_prologue_founder_request` | 10 | `public/assets/characters/prologue/group_prologue_founder_request.png` | 1280×720 | 예 | 미제작 | founder silhouette group |
| `bg_prologue_first_show` | 11 | `public/assets/backgrounds/prologue/bg_prologue_first_show.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_first_show_fallback` |
| `character_main_cutscene_determined` | 12 | `public/assets/protagonist/cutscene/character_main_determined.png` | 512×720 | 예 | 미제작 | protagonist silhouette |
| `bg_prologue_founding` | 13 | `public/assets/backgrounds/prologue/bg_prologue_founding.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_founding_fallback` |
| `bg_prologue_planning` | 14 | `public/assets/backgrounds/prologue/bg_prologue_planning.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_planning_fallback` |
| `bg_prologue_on_stage` | 15 | `public/assets/backgrounds/prologue/bg_prologue_on_stage.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_on_stage_fallback` |
| `bg_prologue_title` | 16 | `public/assets/backgrounds/prologue/bg_prologue_title.png` | 1280×720 | 아니오 | 미제작 | `bg_prologue_title_fallback` |

## 4. 초상화

아래 패턴은 각 ID에 `neutral`, `happy`, `tired`, `surprised`, `upset` 5개를 만든다. 각 조합의 asset key와 경로는 유일하다.

| ID | Asset key pattern | Runtime path pattern | 크기 | 상태 | Fallback |
|---|---|---|---:|---|---|
| `character_main` | `character_main_portrait_{state}` | `public/assets/protagonist/portraits/character_main/character_main_portrait_{state}.png` | 512×512 RGBA | 미제작 5개 | 비이미지 주인공 표시 |
| `character_01` | `character_01_portrait_{state}` | `public/assets/characters/portraits/character_01/character_01_portrait_{state}.png` | 512×512 RGBA | 미제작 5개 | 현재 비이미지 초상 |
| `character_04` | `character_04_portrait_{state}` | `public/assets/characters/portraits/character_04/character_04_portrait_{state}.png` | 512×512 RGBA | 미제작 5개 | 현재 비이미지 초상 |
| `character_05` | `character_05_portrait_{state}` | `public/assets/characters/portraits/character_05/character_05_portrait_{state}.png` | 512×512 RGBA | 미제작 5개 | 현재 비이미지 초상 |

## 5. Office atlas

| Asset key | 대상 | Source | Runtime PNG / JSON | 셀 | 상태 | Fallback |
|---|---|---|---|---:|---|---|
| `character_main_office_atlas` | 인간 주인공 | `art-source/protagonist/office/character_main_office_master.aseprite` | `public/assets/protagonist/office/character_main/character_main_office_atlas.png` / `.json` | 128×128 | 미제작 | `ProtagonistActor` 도형 |
| `character_01_office_atlas` | 외계인 01 | `art-source/characters/office/character_01/character_01_office_master.aseprite` | `public/assets/characters/office/character_01/character_01_office_atlas.png` / `.json` | 128×128 | 미제작 | `StaffActor` 마커 |
| `character_04_office_atlas` | 외계인 04 | `art-source/characters/office/character_04/character_04_office_master.aseprite` | `public/assets/characters/office/character_04/character_04_office_atlas.png` / `.json` | 128×128 | 미제작 | `StaffActor` 마커 |
| `character_05_office_atlas` | 외계인 05 | `art-source/characters/office/character_05/character_05_office_master.aseprite` | `public/assets/characters/office/character_05/character_05_office_atlas.png` / `.json` | 128×128 | 미제작 | `StaffActor` 마커 |

## 6. 승인 상태 규칙

- `미제작`: 계약만 존재하며 파일 없음.
- `초안`: `art-source` 또는 `art-source/exports`에만 존재.
- `승인`: 아트 검수를 통과했지만 runtime export 전.
- `export 완료`: `public/assets`에 승인본 존재, 아직 코드 미연결 가능.
- `런타임 연결 완료`: loader/manifest와 화면 연결 및 후속 수동 검수 완료.

이 문서의 현재 신규 항목은 모두 `미제작`이며 기존 fallback을 제거하지 않는다.
