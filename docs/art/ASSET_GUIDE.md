# 에셋 가이드

> Last Synced: 2026-08-09

## 공통 아트 방향

- 고채도 캐주얼 픽셀 아트
- 둥글고 명확한 SD 실루엣
- 따뜻한 레트로 SF 사무실
- 동일 픽셀 밀도, 외곽선 두께와 광원 방향
- 과도한 사실감, 복잡한 노이즈와 읽기 어려운 미세 디테일 금지

## 캐릭터

| 유형 | 용도 |
|---|---|
| 초상화 | 우측 정보, 직원 목록과 결과 |
| Office sprite | 사무실 배치와 행동 애니메이션 |
| Cutscene art | 프롤로그와 주요 스토리 |

- 체형 차이는 유지하되 기준 높이와 바닥 접지를 통일한다.
- Office sprite 상태: idle, walk, talk, work, tired, happy, upset
- 초상 상태: neutral, happy, tired, surprised, sad

### 원화 레퍼런스와 런타임 에셋 분리

```text
art-source/characters/
└─ references/                # 원화·디자인 기준, 빌드 제외
   ├─ character_main.png
   └─ character_01.png ~ character_07.png

public/assets/characters/
├─ portraits/character_XX/    # 직원 카드·대화·결과
└─ sprites/character_XX/      # Office Hub·촬영 장면
```

- 현재 1536×1024 투명 PNG 7장은 `references`에 보관한다.
- 인간 주인공 원화 `character_main.png`도 같은 참조 폴더에 보관하되 직원 ID·계약 데이터와 연결하지 않는다.
- 원본을 사무실 장면에서 직접 축소해 사용하지 않는다.
- 초상화는 동일한 얼굴 비율·여백·시선 높이를 사용한다.
- Office sprite는 캐릭터 체형 차이를 유지하되 공통 바닥선과 화면상 기준 높이를 정한다.
- 필수 Office sprite 상태는 idle, walk, talk, work, shoot, rest이며 tired, happy, upset은 상태 오버레이 또는 추가 애니메이션으로 제공한다.

### 캐릭터별 시각 식별 요소

| ID | 핵심 실루엣·연출 요소 |
|---|---|
| `character_01` | 외눈, 보라색 실크햇·정장, 망토 |
| `character_02` | 초록 잎사귀 몸, 머리 위 분홍 꽃 |
| `character_03` | 보라색 단안 얼굴, 금발, 붉은 드레스 |
| `character_04` | 청록색 젤리 몸, 큰 헤드폰, 내부 기포 |
| `character_05` | 초록 피부, 두 촉각, 보라색 재킷 |
| `character_06` | 둥근 분홍 털, 작은 팔다리와 꼬리 |
| `character_07` | 연두색 연체형 몸, 큰 눈, 녹아내리는 감정 표현 |

### 인간 주인공

- 기준 원화: `art-source/characters/references/character_main.png`
- 핵심 식별 요소: 헝클어진 짙은 갈색 머리, 옅은 수염, 갈색 재킷, 아이보리 셔츠, 느슨한 붉은 넥타이, 청바지
- 직원 스프라이트와 별도인 `character_main` 네임스페이스를 사용한다.
- 상세 기준은 `docs/design/characters/character_main.md`를 따른다.

## UI

- 아이콘과 버튼 원본은 텍스트 없이 제작한다.
- 투명 배경을 사용한다.
- 32~44px에서도 읽히는 실루엣을 유지한다.
- hover, selected, disabled와 alert는 승인된 기본 에셋에서 파생한다.
- 색상만으로 상태를 구분하지 않는다.

## 사무실

- 기준 시점: 탑다운과 정면 혼합 3/4
- 공간: 기획 데스크, 회의 공간, 촬영 스테이지, 내 책상, 관리 데스크
- 기준 배경 원본: `art-source/backgrounds/officehub/officehub_background.png`
- 시설 단계별로 형태·장비·조명 변화가 필요하다.
- 상호작용 오브젝트와 순수 배경을 분리 출력한다.
- 상세 레이어·앵커·업그레이드 규칙은 `docs/art/OFFICE_HUB_BACKGROUND_SPEC.md`를 따른다.

## 레퍼런스 사용

- 생성·편집 전 `docs/art/art-direction.md`의 공통 프롬프트와 금지 사항을 적용한다.
- 메인 화면의 HUD 구성은 `art-source/references/gdd_officehub_ui_reference_01.png`를 확인한다.
- 프롤로그 컷 구성과 감정 흐름은 `art-source/references/gdd_prologue_reference_01.png`를 확인한다.
- 인간 주인공 외형은 `art-source/characters/references/character_main.png`를 확인한다.
- 중앙 사무실의 공간 구도는 `art-source/backgrounds/officehub/officehub_background.png`를 기준으로 한다.
- `gdd_meeting_ui_reference_01.png`와 `meeting_ui_reference_01.png`는 폐기 대상이며 사용하지 않는다.
- 새 Office Hub 에셋은 `docs/design/SCREEN_SPEC.md`와 `docs/art/OFFICE_HUB_BACKGROUND_SPEC.md`를 함께 참조한다.

## 파일명

```text
character_{id}_{use}_{state}_{direction}_{frame}.png
office_{facility}_{level}_{state}.png
ui_{category}_{name}_{state}.png
fx_{context}_{name}_{frame}.png
```

예: `character_04_sprite_walk_right_02.png`, `character_02_portrait_happy_front_00.png`
