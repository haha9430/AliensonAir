# 시작 화면·프롤로그·창립 멤버 에셋 제작 규격

> Status: 제작 계약 확정 / 시각 세부 수치 provisional
> Runtime canvas: 1280×720, 16:9
> Scope: 시작 화면, 16컷 프롤로그, `character_main`, `character_01`, `character_04`, `character_05`
> Runtime integration: 이 문서의 범위 밖

## 1. 목적과 기준

이 문서는 승인 에셋을 만들기 전 제작자가 같은 해상도, 픽셀 밀도, 파일명과 검수 기준으로 작업할 수 있게 하는 제작 계약이다. 레퍼런스 원본은 구도와 외형 기준일 뿐 런타임 파일이 아니다.

- 시작 화면 레퍼런스: `art-source/references/gdd_start_reference_01.png`
- 프롤로그 레퍼런스: `art-source/references/gdd_prologue_reference_01.png`
- Office Hub UI 레퍼런스: `art-source/references/gdd_officehub_ui_reference_01.png`
- Office Hub 기준 배경: `art-source/backgrounds/officehub/officehub_background.png`
- 인간 주인공 원화: `art-source/characters/references/character_main.png`
- 외계인 원화: `art-source/characters/references/character_01.png`~`character_07.png`
- 현재 구현 데이터: `src/content/prologueCutscene.json`, `src/content/protagonist.json`

시작 화면과 프롤로그의 공식 등장 인물은 `character_main`, `character_01`, `character_04`, `character_05`다. 시작 화면 레퍼런스 속 다른 외계인과 프롤로그 레퍼런스 속 기존 3인방은 공식 로스터보다 우선하지 않는다.

## 2. 공통 제작 계약

### 2.1 해상도와 픽셀 밀도

| 항목 | 확정·권장 값 | 상태 |
|---|---|---|
| 실제 Phaser 기준 | 1280×720, 16:9 | 확정 |
| 모바일 최소 | 800×360 가로, 세로 모드 차단 | 확정 |
| 배경·컷신 AI/페인팅 초안 | 2560×1440 이상 | 권장 |
| 승인 논리 픽셀 마스터 | 640×360 | 권장, 샘플 승인 후 확정 |
| 배경·컷신 런타임 출력 | 1280×720, 논리 마스터의 정확한 2배 nearest-neighbor | 확정 후보 |
| 투명 시작 화면 캐릭터 마스터 | 256×360 논리 픽셀 캔버스 | 권장 |
| 투명 시작 화면 캐릭터 출력 | 512×720 PNG | 권장 |
| 초상화 논리 마스터/출력 | 256×256 / 512×512 PNG | 권장 |
| Office 스프라이트 셀 | 128×128 runtime px | 제작 초안, 첫 샘플 후 확정 |

현재 Phaser는 `pixelArt: false`, `antialias: true`다. 실제 연결 단계에서 픽셀 에셋에 별도 texture filtering을 적용할지 결정해야 한다. 이 문서는 런타임 설정을 변경하지 않는다.

AI 초안은 그대로 export하지 않는다. 실루엣, 외곽선과 팔레트를 640×360 논리 격자 또는 해당 캐릭터 격자에 맞춰 수동 정리한 뒤 정수 배율로 출력한다. 비정수 확대·축소, 흐릿한 업스케일과 보간 필터를 금지한다.

### 2.2 색상·알파·광원

- 색 공간: sRGB.
- 불투명 배경: PNG-24 RGB. 투명 캐릭터·아이콘·FX: PNG-32 RGBA, straight alpha.
- 반투명 가장자리의 검정·흰색 매트와 색 번짐을 제거한다.
- 장면 핵심 팔레트는 32~48색, 캐릭터별 식별색은 8~16색을 권장한다. 한 프레임의 실질 색상은 64색 안팎을 목표로 하되 레퍼런스 보존에 필요한 경우 예외를 기록한다.
- 외곽선은 논리 픽셀 기준 기본 1px, 주 실루엣 강조는 최대 2px이다. 작은 얼굴 내부선은 주 외곽선보다 밝고 얇게 한다.
- 기본 주광은 화면 좌상단 10~11시 방향, 그림자는 우하단이다. 무대·네온은 별도 FX 레이어로 추가하고 기본 명암을 뒤집지 않는다.
- 접지 그림자는 캐릭터 원본에 굽지 않는다. 별도 공용 또는 장면별 FX로 관리한다.

### 2.3 안전 영역과 기준점

- 1280×720의 핵심 안전 영역은 좌우 64px, 상하 36px 안쪽이다.
- 시작 화면 로고와 얼굴은 중앙 1152×648 안에 둔다. 하단 144px은 React 메뉴와 안내 문구가 올라오는 UI 예약 영역이다.
- 프롤로그 하단 202px(약 28%)은 대사 UI 예약 영역이다. 얼굴, 손동작과 서사 소품을 이 영역에 두지 않는다.
- 캐릭터 전신의 발 기준점은 `(0.5, 1.0)`이다. 모든 포즈와 프레임에서 발 바닥선과 좌우 중심을 유지한다.
- 머리, 모자, 촉각과 젤리 변형은 캔버스 안쪽 최소 8 논리 px 여백을 확보한다.
- 모바일 가로에서는 원본을 임의로 확대 크롭하지 않는다. 16:9 Scene을 contain/FIT하고 추가 폭은 배경 bleed 또는 UI로 처리한다.

### 2.4 파일과 레이어 규칙

```text
art-source/                         # 편집 가능한 마스터·프롬프트·제작 기록
art-source/exports/                 # 승인 전 후보 출력
public/assets/                      # 승인 후 런타임 파일
```

- 영문 소문자, 숫자와 밑줄만 사용한다. 버전은 source와 검수 후보에만 `_v01`로 기록하고 안정적인 runtime asset key에는 넣지 않는다.
- UI 문구, 대사, 수치, 컷 번호, `NEXT`, `CLICK TO START`를 이미지에 굽지 않는다.
- 캐릭터 네 명을 시작 화면 배경에 영구 합성하지 않는다.
- source master는 Aseprite, PSD 또는 레이어 보존 형식을 사용하고 export PNG와 분리한다.
- 생성 기록에는 `asset_key`, 참조 경로, 프롬프트 버전, 생성일, 수동 수정 내역과 승인자를 남긴다.

### 2.5 AI 생성 후 필수 수동 보정

1. 손, 눈, 촉각, 헤드폰, 모자, 의상과 소품 개수 교정.
2. 동일 캐릭터의 얼굴 비율·색상·실루엣 통일.
3. 논리 픽셀 격자에 맞지 않는 반픽셀·안티앨리어싱 제거.
4. 외곽선 두께, 좌상단 광원과 우하단 그림자 통일.
5. 알파 가장자리, 잘린 장식과 불필요한 배경 제거.
6. 임의 텍스트·워터마크·추가 인물 제거.
7. 100%, 50%와 실제 표시 크기에서 실루엣 검수.

## 3. 시작 화면 제작 패키지

### 3.1 레이어와 파일 목록

| 순서 | Asset key | 용도 | Source | Runtime export | 권장 출력 | 알파 | 기준점 |
|---:|---|---|---|---|---:|:---:|---|
| 0 | `bg_start_main` | 사무실·소극장 배경 | `art-source/start/background/bg_start_main_master.aseprite` | `public/assets/backgrounds/start/bg_start_main.png` | 1280×720 | 아니오 | 좌상단 |
| 1 | `fx_start_floor_shadow` | 네 인물 접지 그림자 | `art-source/start/fx/fx_start_floor_shadow_master.aseprite` | `public/assets/effects/start/fx_start_floor_shadow.png` | 1280×720 | 예 | 좌상단 |
| 2 | `character_main_start` | 인간 주인공 전신 | `art-source/start/characters/character_main_start_master.aseprite` | `public/assets/protagonist/start/character_main_start.png` | 512×720 | 예 | 발 아래 중앙 |
| 3 | `character_01_start` | 창립 멤버 전신 | `art-source/start/characters/character_01_start_master.aseprite` | `public/assets/characters/start/character_01_start.png` | 512×720 | 예 | 발 아래 중앙 |
| 4 | `character_04_start` | 창립 멤버 전신 | `art-source/start/characters/character_04_start_master.aseprite` | `public/assets/characters/start/character_04_start.png` | 512×720 | 예 | 발 아래 중앙 |
| 5 | `character_05_start` | 창립 멤버 전신 | `art-source/start/characters/character_05_start_master.aseprite` | `public/assets/characters/start/character_05_start.png` | 512×720 | 예 | 발 아래 중앙 |
| 6 | `logo_aliens_on_air` | 영문 브랜드 로고 | `art-source/start/branding/logo_aliens_on_air_master.aseprite` | `public/assets/ui/branding/logo_aliens_on_air.png` | 768×320 | 예 | 상단 중앙 |
| 7 | `fx_start_neon_overlay` | 선택형 네온·광원 | `art-source/start/fx/fx_start_neon_overlay_master.aseprite` | `public/assets/effects/start/fx_start_neon_overlay.png` | 1280×720 | 예 | 좌상단 |
| 8 | `ui_icon_start` | 시작 의미 아이콘 | `art-source/ui/icons/ui_icon_start_master.aseprite` | `public/assets/ui/icons/ui_icon_start.png` | 64×64 | 예 | 중앙 |
| 9 | `ui_icon_settings` | 설정 아이콘 | `art-source/ui/icons/ui_icon_settings_master.aseprite` | `public/assets/ui/icons/ui_icon_settings.png` | 64×64 | 예 | 중앙 |
| 10 | `ui_icon_credits` | 크레딧 아이콘 | `art-source/ui/icons/ui_icon_credits_master.aseprite` | `public/assets/ui/icons/ui_icon_credits.png` | 64×64 | 예 | 중앙 |

React가 `게임 시작`, `설정`, `크레딧`, `아무 키나 누르세요`, 버전과 저장 안내를 렌더링한다. 로고는 고유 브랜드 조형이므로 이미지 에셋이지만 메뉴 문구는 이미지에 포함하지 않는다.

### 3.2 구도와 반응형

- 배경은 레트로 방송 준비실과 작은 소극장을 결합하고 중앙 인물 영역을 비운다.
- 로고는 상단 중앙에 두되 하단이 인물의 머리·촉각과 겹치지 않는다.
- 캐릭터의 화면상 배치는 조립 데이터에서 정한다. 파일명과 asset key에는 `left`, `center`, `right`를 넣지 않는다.
- 데스크톱은 네 인물과 로고를 모두 표시한다. 800×360에서는 같은 16:9 구도를 축소하고 메뉴를 React 오버레이로 재배치한다.
- 모션 감소 시 네온 깜빡임, 부유 먼지, 로고 펄스와 캐릭터 idle parallax를 끈다.

### 3.3 시작 화면 생성 프롬프트

모든 프롬프트 앞에 다음 공통문을 붙인다.

```text
Aliens on Air의 따뜻한 레트로 픽셀 아트, 현대 지구의 작은 외계인 코미디 제작사, 16:9, 선명하고 읽기 쉬운 실루엣, 제한된 팔레트, 논리 픽셀 격자에 맞는 일정한 외곽선, 좌상단의 따뜻한 주광과 우하단 그림자, 과도한 안티앨리어싱과 흐릿한 업스케일 없음.
```

| 작업 | 바로 사용할 한국어 프롬프트 |
|---|---|
| 배경 | `인물이 없는 시작 화면 배경. 낡지만 따뜻한 지구의 방송 준비실과 작은 촬영 무대가 한 공간에 있고, 위쪽에는 로고를 놓을 어두운 벽면, 중앙에는 네 캐릭터 전신을 놓을 깨끗한 바닥 여백, 하단에는 React 메뉴용 여백. 우주선이나 외계 행성이 중심이 아니며 텍스트와 로고가 없는 불투명 배경.` |
| 로고 | `ALIENS ON AIR 영문 브랜드 로고만 단독 제작. 라임과 코랄 네온, 방송 간판의 직사각 프레임, A와 전파 모티프를 단순한 픽셀 형태로 결합. 작은 크기에서도 읽히며 실제 알파 채널을 가진 투명 PNG. 다른 문구와 버튼 없음.` |
| `character_main` | `character_main 원화를 기준으로 헝클어진 짙은 갈색 머리, 옅은 수염, 피곤한 눈과 작은 비대칭 미소, 갈색 재킷, 구겨진 아이보리 셔츠, 느슨한 붉은 넥타이, 청바지와 갈색 구두를 정확히 유지한 전신. 팀을 바라보는 편안한 프로듀서 자세, 실제 알파 채널.` |
| `character_01` | `character_01 원화를 기준으로 커다란 외눈, 보라색 실크햇·정장·망토와 금색 장식을 정확히 유지한 전신. 창립 팀을 소개하는 자신감 있는 쇼맨 자세, 눈·모자·망토 형태 일관, 실제 알파 채널.` |
| `character_04` | `character_04 원화를 기준으로 투명한 청록 젤리 몸, 큰 적색 헤드폰과 내부 기포를 정확히 유지한 전신. 기대감 있게 살짝 튀는 자세, 몸의 외곽과 헤드폰이 잘리지 않으며 실제 알파 채널.` |
| `character_05` | `character_05 원화를 기준으로 밝은 초록 피부, 두 촉각, 보라색 재킷, 청바지와 운동화를 정확히 유지한 전신. 친근하게 손을 내밀고 팀에 자연스럽게 섞인 자세, 촉각 개수와 의상 일관, 실제 알파 채널.` |
| 아이콘 3종 | `텍스트 없는 단일 UI 아이콘. 시작은 오른쪽 삼각형, 설정은 단순 톱니, 크레딧은 두 사람 실루엣. 64×64 투명 PNG, 동일한 2px runtime 외곽선과 제한 팔레트, 44px 표시에서도 구분 가능.` |

## 4. 프롤로그 16컷 제작 패키지

### 4.1 재사용 세트

| Set key | 사용 컷 | 구성 |
|---|---|---|
| `set_prologue_earth` | 1 | 밝은 지구와 별 배경 |
| `set_prologue_city_arrival` | 2 | 지구 야간 도시의 도착 지점 |
| `set_prologue_silent_home` | 3~6 | 저채도 고향 도시, 군중·금지 표지·조명 변형 |
| `set_prologue_archive` | 7 | 기록 보관실과 화면 프레임 |
| `set_prologue_retired_room` | 8~10, 12 | 주인공의 낡은 방, 조명·인물 위치 변형 |
| `set_prologue_small_stage` | 11, 15 | 작은 무대, 실패/성공 조명 변형 |
| `set_prologue_foundation_office` | 13~14 | 초기 제작사 공간, 단체/회의 배치 변형 |
| `set_prologue_title_venue` | 16 | 밤의 지하 공연장 외관과 네온 프레임 |

배경 master를 재사용하되 컷별 색상·소품·캐릭터 레이어는 비파괴 variant로 보관한다. 컷 3~6처럼 같은 세계를 설명하는 장면은 공통 세트를 쓰고, 컷 7·11·16처럼 서사 기능이 다른 장면은 독립 세트를 사용한다.

### 4.2 공통 프롬프트와 제외 조건

```text
[공통] Aliens on Air의 따뜻한 레트로 2D 픽셀 아트 컷신, 1280×720 16:9 최종 구도, 논리 픽셀 640×360 기준, 명확한 실루엣, 제한 팔레트, 좌상단 주광, 하단 28%는 대사 UI 안전 영역으로 비워 둔다. 캐릭터와 배경은 분리 가능한 레이어를 전제로 한다.

[Negative] 대사, 컷 번호, NEXT, CLICK TO START, 한글·영문 UI 문구, 워터마크, 임의 로고, 요청하지 않은 캐릭터, 우주 전쟁, 공포 신체 훼손, 사진풍, 흐릿한 업스케일, 과도한 안티앨리어싱, 잘못된 눈·손·촉각·의상, 레퍼런스 3인방 외형을 공식 캐릭터에 혼합하는 표현 금지.
```

### 4.2.1 컷 조립 방식

| 방식 | 컷 | 규칙 |
|---|---|---|
| 불투명 배경 중심 | 1, 6, 16 | 배경 한 장을 기본으로 하되 별·먼지·네온은 선택 FX로 분리한다. |
| 배경+캐릭터 분리 | 2~3, 7~11, 13~15 | 배경, 각 캐릭터, 접지 그림자와 전경 FX를 분리한다. 창립 멤버는 ID별 레이어이며 슬롯은 조립 시 결정한다. |
| 배경+소품 분리 | 4~5 | 공통 고향 배경 위에 금지 픽토그램 또는 군중 variation을 별도 레이어로 둔다. |
| 캐릭터 강조 | 12 | 공통 은퇴 방 배경에 `character_main` 결심 포즈와 측광 FX를 분리한다. |

### 4.3 컷별 제작표와 프롬프트

각 행의 한국어 프롬프트를 공통 프롬프트와 결합해 사용한다. `founder_left`, `founder_center`, `founder_right`는 조립 슬롯이며 캐릭터 ID와의 영구 대응은 TBD다.

| 컷 ID | # | 목적·인물·포즈 | 카메라·조명·FX | Source / Runtime key / Runtime path | 한국어 프롬프트 | English helper keywords | 검수 기준 |
|---|---:|---|---|---|---|---|---|
| `prologue_cut_01_earth` | 1 | 재미있는 행성 지구 소개, 인물 없음 | 우주에서 본 지구, 밝은 청록·파랑, 별 | `art-source/prologue/sets/set_prologue_earth_master.aseprite` / `bg_prologue_earth` / `public/assets/backgrounds/prologue/bg_prologue_earth.png` | `밝고 생기 있는 지구가 화면 중앙에 크게 보이고 도시 불빛과 푸른 대기가 웃음의 목적지를 암시한다. 하단은 어둡고 단순하게 비운다.` | `bright Earth, hopeful destination, orbital wide shot` | 지구가 주제이며 전쟁·우주선 없음 |
| `prologue_cut_02_arrival` | 2 | 창립 3인방, 기대하는 팀 실루엣 | 지구 야간 도시, 낮은 와이드숏, 간판 빛 | `art-source/prologue/sets/set_prologue_city_arrival_master.aseprite` / `bg_prologue_city_arrival` / `public/assets/backgrounds/prologue/bg_prologue_city_arrival.png` | `지구의 밤거리 도착 지점에서 공식 창립 멤버 세 명이 도시를 올려다본다. character_01·04·05 외형을 각각 보존하되 좌중우 배치는 교체 가능한 레이어다.` | `founder trio, Earth city night, anticipation, swappable slots` | 공식 01·04·05만 등장, 슬롯 고정 금지 |
| `prologue_cut_03_silent_home` | 3 | 세 창립 멤버의 고향 회상, 무표정 | 고향 도시 와이드숏, 저채도 회색 | `art-source/prologue/sets/set_prologue_silent_home_master.aseprite` / `bg_prologue_silent_home` / `public/assets/backgrounds/prologue/bg_prologue_silent_home.png` | `웃음이 사라진 고향 도시. 창립 멤버 세 명이 말없이 서 있고 건물과 주민은 회색빛이며 자세와 눈 방향으로 침묵을 표현한다.` | `silent alien hometown, desaturated, emotional stillness` | 색상 외 자세로 침묵 전달 |
| `prologue_cut_04_comedy_lost` | 4 | 코미디가 사라진 사회, 세 명 당황 | 금지 표지 전경, 고정 중경숏 | `art-source/prologue/props/prop_no_comedy_sign_master.aseprite` / `prop_prologue_no_comedy_sign` / `public/assets/props/prologue/prop_no_comedy_sign.png` | `고향 도시의 공공 게시판에 웃음과 공연의 부재를 상징하는 텍스트 없는 금지 픽토그램, 뒤에 창립 멤버 세 명이 무표정하게 지나간다.` | `comedy forbidden pictogram, gray society, no text` | 읽을 수 있는 글자 없음 |
| `prologue_cut_05_people_tired` | 5 | 주민 개인들의 무기력 | 군중 클로즈 중경, 낮은 대비 | `art-source/prologue/crowd/home_crowd_tired_master.aseprite` / `crowd_prologue_home_tired` / `public/assets/characters/prologue/crowd_prologue_home_tired.png` | `서로 다른 체형의 고향 주민 몇 명이 어깨와 시선을 늘어뜨리고 앉거나 서 있다. 웃음 없음은 표정과 동작으로 보이며 공포스럽지 않다.` | `tired crowd, slumped poses, quiet melancholy` | 반복 복제 티가 나지 않음 |
| `prologue_cut_06_society_tired` | 6 | 사회 전체의 무기력 확대 | 넓은 군중·도시, 원경, 정지 먼지 | `art-source/prologue/sets/set_prologue_silent_home_society_master.aseprite` / `bg_prologue_society_tired` / `public/assets/backgrounds/prologue/bg_prologue_society_tired.png` | `회색 도시 광장 전체를 채운 무기력한 주민 군중, 멈춘 상점과 꺼진 무대 조명. 개인 장면보다 넓은 규모가 읽힌다.` | `wide exhausted society, dormant city square, low saturation` | 컷 5보다 규모가 커 보임 |
| `prologue_cut_07_legend_found` | 7 | 기록 속 과거 주인공 발견 | 모니터 중심, 청색 신호와 따뜻한 화면 | `art-source/prologue/sets/set_prologue_archive_master.aseprite` / `bg_prologue_archive` / `public/assets/backgrounds/prologue/bg_prologue_archive.png` | `창립 멤버 세 명이 오래된 기록 화면을 둘러보고, 화면 안에는 character_main의 과거 무대 실루엣이 있다. 청색 기록실 속 화면만 따뜻하게 빛난다.` | `archive monitor, legendary comedian footage, hope returns` | 화면 속 주인공 외형 일관, 화면 글자 없음 |
| `prologue_cut_08_retired_legend` | 8 | 은퇴한 현재 주인공 | 빈 무대 또는 낡은 방, 중간숏, 차가운 여백 | `art-source/prologue/sets/set_prologue_retired_room_master.aseprite` / `bg_prologue_retired_room` / `public/assets/backgrounds/prologue/bg_prologue_retired_room.png` | `character_main이 낡은 방의 의자에 피곤하게 앉아 있고 멀리 꺼진 무대 조명이나 오래된 마이크가 보인다. 갈색 재킷과 붉은 넥타이 외형 유지.` | `retired comedian, dim room, empty stage memory, weary` | 과거 영웅처럼 과장하지 않음 |
| `prologue_cut_09_first_meeting` | 9 | 첫 만남의 어색함 | 좁은 방 와이드, 문 쪽 세 명·안쪽 주인공 | `art-source/prologue/sets/set_prologue_retired_room_master.aseprite` / `bg_prologue_first_meeting` / `public/assets/backgrounds/prologue/bg_prologue_first_meeting.png` | `좁은 방 입구에 공식 창립 멤버 세 명이 조심스럽게 서고 character_main은 반대편에서 당황해 바라본다. 네 인물 사이 빈 공간으로 어색함을 만든다.` | `awkward first meeting, cramped room, four characters` | 네 인물 식별, 슬롯과 ID 분리 |
| `prologue_cut_10_request` | 10 | 진심 어린 부탁과 거절 직전 | 주인공 어깨너머, 세 명 정면, 따뜻한 작은 조명 | `art-source/prologue/characters/founder_request_group_master.aseprite` / `group_prologue_founder_request` / `public/assets/characters/prologue/group_prologue_founder_request.png` | `주인공의 어깨 너머로 세 창립 멤버가 진지하고 간절한 자세로 부탁한다. 말풍선과 글자는 없고 각 캐릭터의 눈·촉각·몸 형태로 감정을 표현한다.` | `over-shoulder request, sincere founder trio, warm spot light` | 텍스트 없이 부탁 감정 전달 |
| `prologue_cut_11_first_show` | 11 | 처참하지만 가능성 있는 첫 공연 | 작은 무대 정면, 어긋난 포즈, 따뜻한 스폿 | `art-source/prologue/sets/set_prologue_small_stage_master.aseprite` / `bg_prologue_first_show` / `public/assets/backgrounds/prologue/bg_prologue_first_show.png` | `작은 지구 무대에서 01은 과장된 진행, 04는 엇박자 젤리 바운스, 05는 어색하게 수습한다. 실패한 공연이지만 한 순간의 매력은 선명하다.` | `awkward amateur comedy show, imperfect timing, hidden potential` | 조롱이나 부상 없이 실패와 매력 공존 |
| `prologue_cut_12_producer` | 12 | 주인공의 프로듀서 결심 | 주인공 중간 클로즈업, 따뜻한 측광 | `art-source/prologue/characters/character_main_determined_master.aseprite` / `character_main_cutscene_determined` / `public/assets/protagonist/cutscene/character_main_determined.png` | `character_main이 팔짱을 풀고 작은 미소와 집중한 눈으로 무대를 분석한다. 피곤한 외형은 유지하되 프로듀서로 결심한 변화가 자세에 보인다.` | `producer decision, dry smile, analytical resolve` | 영웅 포즈보다 건조한 결심 |
| `prologue_cut_13_founding` | 13 | 네 사람의 회사 설립 | 첫 사무실 단체숏, 따뜻한 주황·민트 | `art-source/prologue/sets/set_prologue_foundation_office_master.aseprite` / `bg_prologue_founding` / `public/assets/backgrounds/prologue/bg_prologue_founding.png` | `작고 낡은 제작사 사무실에서 인간 주인공과 공식 창립 멤버 세 명이 처음 한 팀으로 선다. 빈 간판 프레임은 있으나 글자나 로고는 넣지 않는다.` | `small production office founding, warm team portrait, blank sign` | 네 명 모두 식별, 로고 합성 없음 |
| `prologue_cut_14_planning` | 14 | 첫 기획 회의 | 테이블 3/4 숏, 메모·보드 소품 | `art-source/prologue/sets/set_prologue_foundation_office_master.aseprite` / `bg_prologue_planning` / `public/assets/backgrounds/prologue/bg_prologue_planning.png` | `인간 프로듀서와 공식 창립 멤버 세 명이 작은 테이블에서 기획 회의한다. 01은 발표, 04는 리듬 반응, 05는 메모를 돕지만 고정 역할처럼 보이지 않는다.` | `creative planning meeting, producer and alien coworkers, 3/4 view` | 문서·보드에 읽을 수 있는 글자 없음 |
| `prologue_cut_15_on_stage` | 15 | 개성을 코미디로 발전 | 무대 와이드, 관객 실루엣, 보라·주황 조명 | `art-source/prologue/sets/set_prologue_small_stage_success_master.aseprite` / `bg_prologue_on_stage` / `public/assets/backgrounds/prologue/bg_prologue_on_stage.png` | `같은 작은 무대가 더 자신감 있는 공연으로 변하고, 01·04·05의 고유 실루엣과 인간 프로듀서의 무대 옆 연출이 조화를 이룬다. 관객은 전경 실루엣.` | `confident comedy performance, vivid stage, audience silhouettes` | 컷 11과 성장 대비, 캐릭터 혼합 금지 |
| `prologue_cut_16_title` | 16 | 장기 목표와 시작 입력 배경 | 밤의 지하 공연장 외관, 네온 프레임 | `art-source/prologue/sets/set_prologue_title_venue_master.aseprite` / `bg_prologue_title` / `public/assets/backgrounds/prologue/bg_prologue_title.png` | `밤의 지구 도시에 있는 작은 지하 공연장 외관, 따뜻한 창문과 비어 있는 네온 간판 프레임, 앞으로 확장될 무대를 암시한다. 타이틀과 CLICK TO START는 넣지 않는다.` | `night basement comedy venue, empty neon sign frame, inviting finale` | 텍스트·타이틀 없음, UI 안전 영역 확보 |

## 5. 캐릭터 초상화 제작 규격

### 5.1 공통 계약

- 출력 512×512 RGBA, 논리 마스터 256×256.
- 머리·촉각·모자 포함 흉상, 시선 높이 y=42%±3%, 좌우 중심 x=50%.
- 실제 알파 채널, 배경·접지 그림자 없음. 선택 테두리는 UI에서 처리한다.
- 상태: `neutral`, `happy`, `tired`, `surprised`, `upset`.
- Source: 직원은 `art-source/characters/portraits/{id}/{id}_portrait_master.aseprite`, 주인공은 `art-source/protagonist/portraits/character_main_portrait_master.aseprite`.
- Runtime: 직원은 `public/assets/characters/portraits/{id}/{id}_portrait_{state}.png`, 주인공은 `public/assets/protagonist/portraits/character_main/character_main_portrait_{state}.png`.
- Asset key: `{id}_portrait_{state}`.

### 5.2 캐릭터별 표정 프롬프트

다음 기본문 뒤에 상태 문구를 붙인다.

```text
따뜻한 레트로 픽셀 아트 게임 초상화, 512×512 투명 PNG, 흉상, 정면 또는 약한 3/4 시선, 선명한 실루엣, 동일한 얼굴 비율과 의상, 좌상단 광원, 텍스트와 배경 없음. 과도한 안티앨리어싱과 흐릿한 업스케일 없음.
```

| ID | 외형 고정 프롬프트 | `neutral` / `happy` / `tired` / `surprised` / `upset` |
|---|---|---|
| `character_main` | 헝클어진 짙은 갈색 머리, 옅은 수염, 피곤한 눈, 갈색 재킷, 아이보리 셔츠, 느슨한 붉은 넥타이 | 관찰하는 작은 미소 / 눈가가 풀린 건조한 웃음 / 처진 눈과 흐트러진 넥타이 / 눈이 커지고 한쪽 눈썹 상승 / 입을 다물고 단호해진 시선 |
| `character_01` | 커다란 외눈, 보라 실크햇·정장·망토, 금색 장식 | 자신감 있는 눈 / 눈동자가 밝고 망토가 살짝 들림 / 모자가 기울고 눈꺼풀이 처짐 / 눈동자가 커지고 모자가 들림 / 눈을 가늘게 뜨고 망토를 여밈 |
| `character_04` | 청록 젤리 몸, 큰 적색 헤드폰, 내부 기포 | 잔잔한 바운스 / 몸이 둥글게 부풀고 기포 상승 / 몸이 낮게 퍼지고 기포 감소 / 몸이 넓게 퍼지며 눈이 커짐 / 몸 표면이 살짝 흐려지고 헤드폰이 처짐 |
| `character_05` | 밝은 초록 피부, 두 촉각, 보라 재킷 | 친근한 미소 / 촉각이 위로 펴지고 크게 웃음 / 촉각과 어깨가 처짐 / 촉각 끝이 벌어지고 눈이 커짐 / 촉각이 뒤로 젖고 입을 다문 표정 |

## 6. Office Hub 스프라이트 제작 규격

### 6.1 공통 계약

- 런타임 셀: 128×128 RGBA. 발의 마지막 불투명 픽셀은 셀 하단 y=127에 맞추고 origin은 `(0.5, 1)`이다.
- 기준 표시 높이: 80~96 Scene px. `character_04`처럼 작은 체형은 폭과 바운스로, `character_01`의 모자는 높이 여백으로 식별한다.
- 방향: `front`, `left`, `right`, `back` 4방향. 첫 샘플 승인 전 자동 좌우 반전을 사용하지 않는다.
- 그림자는 별도 공용 texture. 스프라이트에 굽지 않는다.
- 캐릭터당 atlas PNG+JSON을 사용한다. frame key는 `{id}_{state}_{direction}_{frame:02}`다.
- 직원 source/runtime: `art-source/characters/office/{id}/{id}_office_master.aseprite` → `public/assets/characters/office/{id}/{id}_office_atlas.{png,json}`.
- 주인공 source/runtime: `art-source/protagonist/office/character_main_office_master.aseprite` → `public/assets/protagonist/office/character_main/character_main_office_atlas.{png,json}`.
- atlas asset key: `{id}_office_atlas`.

### 6.2 상태별 프레임 계약

| 상태 | 프레임/방향 | FPS | 반복 | 동작·선택 영역 |
|---|---:|---:|:---:|---|
| `idle` | 4 | 6 | 예 | 미세 호흡·관찰, hit area 폭 52×높이 88px |
| `walk` | 6 | 10 | 예 | 발 교차와 몸 중심 이동, hit area 56×88px |
| `talk` | 4 | 8 | 예 | 얼굴·손·촉각의 대화 리듬, hit area 56×88px |
| `work` | 6 | 8 | 예 | 자료·키보드·소품을 향한 반복 동작, 소품은 별도 layer 권장 |
| `shoot` | 6 | 10 | 예 | 카메라를 향한 공연·연출 동작, 무대 FX 별도 |
| `rest` | 4 | 6 | 예 | 앉기·늘어짐·느린 호흡, 실제 회복 수치는 UI/도메인 담당 |

스프라이트 시트 source row는 `idle → walk → talk → work → shoot → rest`, 각 상태 안에서 `front → left → right → back` 순서다. 런타임은 trim atlas를 사용하되 원본 셀의 pivot 메타데이터를 보존한다.

### 6.3 Office 스프라이트 프롬프트

AI로 완성 시트를 한 번에 만들지 않는다. 아래 프롬프트로 한 포즈의 키프레임을 만들고, Aseprite에서 동일 격자·바닥선으로 수동 애니메이션한다.

```text
Aliens on Air Office Hub용 2D 픽셀 아트 스프라이트 한 프레임. 128×128 투명 PNG, 전신, 발 아래 중앙 origin, 기존 캐릭터 레퍼런스의 실루엣·색상·눈·촉각·의상·소품을 정확히 유지. [방향]을 보고 [상태 동작] 중이다. Office Hub의 3/4 시점과 좌상단 광원, 읽기 쉬운 굵은 외곽선, 실제 알파 채널. 텍스트, 그림자 배경, 여러 프레임, 스프라이트 시트, 워터마크 없음.
```

| ID | 상태 동작 보정 |
|---|---|
| `character_main` | `idle` 주머니 손과 관찰, `walk` 느슨한 보폭, `talk` 건조한 손짓, `work` 모니터·메모 분석, `shoot` 카메라 옆 연출 지시, `rest` 의자에 기대기. 직원이 아닌 프로듀서 에셋 경로 사용. |
| `character_01` | `idle` 망토와 모자 정리, `walk` 쇼맨 보폭, `talk` 과장된 소개, `work` 기획 자료 발표, `shoot` 모자 인사, `rest` 모자를 내려 눈 가리기. |
| `character_04` | `idle` 젤리 바운스·기포, `walk` 통통 튀기, `talk` 리듬 진동, `work` 헤드폰 박자, `shoot` 몸 퍼짐 리액션, `rest` 낮고 넓게 늘어짐. |
| `character_05` | `idle` 촉각 관찰, `walk` 자연스러운 보폭, `talk` 친근한 손짓, `work` 지구 물건 사용, `shoot` 상황 적응 리액션, `rest` 재킷을 풀고 촉각 내리기. |

## 7. 공통 Negative constraints

모든 생성 프롬프트 끝에 다음을 붙인다.

```text
No text, letters, numbers, subtitles, UI labels, dialogue boxes, watermark, signature, random logo, extra characters, duplicated limbs, wrong eye count, wrong antenna count, mixed character designs, species recolor, costume redesign, blurry upscale, soft anti-aliasing, photorealism, 3D render, black or white fake transparency background. Preserve actual alpha transparency where requested.
```

`logo_aliens_on_air` 제작에는 위 문구 중 `No text, letters`만 적용하지 않는다. 승인된 영문 `ALIENS ON AIR` 외의 메뉴 문구·숫자·서명·워터마크는 여전히 금지한다.

## 8. 승인 게이트

1. 레퍼런스 정체성: 얼굴·체형·의상·색상과 핵심 소품이 원화와 일치한다.
2. 기술 규격: 크기, sRGB, RGB/RGBA, 파일명, pivot과 안전 영역이 맞다.
3. 장면 일관성: 외곽선, 픽셀 밀도, 좌상단 광원과 팔레트가 일치한다.
4. UI 분리: 이미지에 대사·메뉴·수치·입력 문구가 없다.
5. 접근성: 실루엣과 감정이 색상 외 자세·형태로도 구분된다.
6. 정적 검사: asset key와 runtime path 중복이 없고 알파 가장자리가 깨끗하다.
7. 승인 전 파일은 `art-source/exports`에만 두며 `public/assets`에 넣지 않는다.

## 9. TBD와 후속 결정

- 640×360 논리 픽셀 마스터와 2배 runtime export를 최종 채택할지 첫 배경 샘플로 확인한다.
- Office 셀 128×128과 상태별 프레임 수는 네 캐릭터의 첫 `idle`·`walk` 샘플 후 확정한다.
- 프롤로그의 `founder_left`, `founder_center`, `founder_right` 슬롯과 공식 ID 대응은 연출 단계에서 정한다. 파일명·데이터에 영구 고정하지 않는다.
- 시작 화면 네 인물의 최종 겹침 순서와 로고 크기는 개별 투명 레이어 조립 시 확정한다.
- 로고의 정확한 자간과 네온 색상은 브랜드 승인 대상이다.
- 최종 에셋 제작과 런타임 TypeScript manifest 연결은 별도 작업이다.
