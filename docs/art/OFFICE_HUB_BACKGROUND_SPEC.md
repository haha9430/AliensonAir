# Office Hub 배경·공간 아트 명세

> Source Asset: `art-source/backgrounds/officehub/officehub_background.png`
> Runtime Asset: `public/assets/backgrounds/officehub/officehub_background.png`
> Related UI Reference: `art-source/references/gdd_officehub_ui_reference_01.png`
> Last Synced: 2026-08-09

## 역할

`officehub_background.png`는 외코클의 메인 사무실 중앙 Scene을 정의하는 기준 배경이다. 배경은 플레이어가 다섯 기능 구역과 직원 상태를 한눈에 이해하도록 돕는 공간 보드이며, HUD와 캐릭터가 올라오기 전의 기본 레이어다.

## 공간 지도

| ID | 구역 | 화면 위치 | 시각 식별 요소 | 기능 |
|---|---|---|---|---|
| `zone_planning` | 기획 데스크 | 좌측 하단 | 파란 러그, 노트북 책상 | 트렌드·기획안 |
| `zone_meeting` | 회의 공간 | 상단 중앙 | 보라 러그, 원형 테이블 | 미팅·관계 |
| `zone_shooting` | 촬영 스테이지 | 우측 상단 | 파란 커튼, 카메라·마이크·조명 | 촬영·재촬영 |
| `zone_owner` | 내 책상 | 하단 중앙 | 갈색 러그, 모니터 책상 | 현황·저장·하루 종료 |
| `zone_management` | 관리 데스크 | 우측 하단 | 초록 러그, 서랍 책상 | 직원·계약·시설 |

히트 영역은 `src/content/officeZones.ts`에서 1280×720 Scene 좌표와 우선순위로 관리한다. Phaser 입력과 React 키보드 접근성 버튼은 이 정의를 공유하며 좌표를 중복 작성하지 않는다.

## 레이어 분리

| 레이어 | 포함 | 런타임 처리 |
|---|---|---|
| `background_base` | 벽, 바닥, 외곽 프레임, 창과 기본 조명 | 정적 배경 |
| `facility_base` | 책상, 회의 테이블, 촬영 장비, 의자와 러그 | 시설 단계별 교체 가능 |
| `facility_fx` | 모니터, 조명, 문, 선택 광원 | Phaser 애니메이션·오버레이 |
| `staff` | 직원 스프라이트와 그림자 | 현재 행동에 따라 동적 배치 |
| `interaction` | 히트 영역, 라벨, 선택·잠금·알림 표시 | Phaser 입력 + React UI 연결 |
| `hud` | 상단·좌측·우측·하단 UI | React 렌더링 |

기준 PNG를 프로토타입에서 단일 배경으로 사용할 수 있으나, 시설 성장과 상태 표현을 구현하기 전에는 `background_base`와 교체 가능한 시설을 분리한다.

## 캐릭터 배치 앵커

- 각 구역은 최소 2개의 행동 앵커와 1개의 대기 앵커를 가진다.
- 촬영 스테이지는 출연, 촬영 대기와 장비 조작 앵커를 분리한다.
- 회의 공간은 테이블 둘레 좌석 앵커와 진행자 서기 앵커를 둔다.
- 통로와 전면 입구에는 이동 전용 웨이포인트를 두고 시설 히트 영역과 겹치지 않게 한다.
- 초기 동시 표시 인원은 3명, 시설 확장 후 최대 4~5명이다.
- 캐릭터별 고정 좌석을 두지 않고 `현재 행동 → 구역 → 사용 가능한 앵커` 순서로 배치한다.
- 실제 앵커 좌표와 우선순위는 `src/content/officeAnchors.ts`에서 관리하며 Scene 코드에 좌표를 중복 작성하지 않는다.
- 현재 행동 전용 앵커가 모두 사용 중이면 같은 구역 대기 앵커, 전역 idle 앵커 순으로 fallback한다.
- 직원 스프라이트 제작 계약은 [`OFFICE_STAFF_SPRITE_SPEC.md`](OFFICE_STAFF_SPRITE_SPEC.md)를 따른다.

## 상호작용 규칙

- 구역 전체를 클릭 가능한 히트 영역으로 만들되 인접 구역과 겹치지 않는다.
- hover/focus에서는 구역 라벨과 가능한 행동을 표시한다.
- selected에서는 러그 또는 시설 주변에 선택광을 표시하고 관련 패널을 연다.
- disabled에서는 잠금 이유와 필요한 자원을 텍스트로 설명한다.
- 직원 클릭은 구역 클릭보다 우선하며 선택 외계인 패널을 갱신한다.
- 공간 오브젝트와 하단 메뉴는 동일한 application command를 호출한다.

## 시설 성장 표현

- 업그레이드는 방 전체를 교체하기보다 해당 구역의 장비, 조명과 소품이 누적되는 방식으로 표현한다.
- 기능 구역의 위치와 대표 색상은 시설 단계가 바뀌어도 유지한다.
- 새 시설이 동선이나 캐릭터 앵커를 가리면 대체 앵커를 함께 정의한다.
- 업그레이드 전후 배경은 같은 카메라, 원점과 캔버스 크기를 사용한다.

## 카메라와 반응형

- 기본 구도는 16:9 가로 화면이며 중앙 Scene 전체가 한눈에 보이게 한다.
- 원본 1672×941 비율을 유지하고 1280×720 안에 중앙 정렬한다. 강제 너비·높이 지정으로 왜곡하지 않는다.
- HUD가 덮는 영역을 고려해 핵심 시설과 행동 캐릭터를 중앙 안전 영역 안에 둔다.
- 모바일 가로에서는 Scene 비율을 유지하고 좌우 HUD를 드로어로 전환한다.
- 과도한 확대·스크롤을 기본 조작으로 요구하지 않는다.
- 세로 화면에서는 배경을 축소 표시하지 않고 가로 회전 안내를 제공한다.

## 런타임 프로토타입 계약

- `PreloadScene`은 manifest의 승인 배경을 로드한 뒤 `OfficeScene`으로 전환한다.
- `OfficeScene`은 배경, 구역 히트 영역과 선택 연출만 담당한다.
- 일반 구역 클릭은 `hub-system:open`, 내 책상은 `hub-panel:open` 명령으로 전달하며 실제 잠금·패널 상태는 Zustand가 결정한다.
- 촬영 종료 후 Phaser 게임 인스턴스를 재생성하지 않고 `OfficeScene`으로 돌아온다.
- `office-zone:hover`, `office-zone:focus`, `office-zone:select`, `office-zone:sync`, `hub-system:open`, `hub-panel:open` payload 타입은 `src/game/bridge/gameEvents.ts`에서 관리한다.
- 개발 환경에서는 URL `?debugZones=1` 또는 `F8`로 구역 경계, ID, 이름과 우선순위를 표시한다. 프로덕션에서는 기본 비활성이다.

## 후속 에셋 작업

- 직원 Office 스프라이트와 애니메이션은 별도 제작한다. 캐릭터 원화를 축소해 대체하지 않는다.
- 시설 단계 표현을 위한 `background_base`, `facility_base`, `facility_fx` 분리 이미지는 후속 제작한다.
- 루트의 중복 후보 `art-source/backgrounds/officehub_background.png`는 기준본과 해시가 달라 자동 삭제하지 않고 비교 보류한다. 런타임과 문서는 하위 폴더 기준본만 참조한다.

## 제작·검수 체크리스트

- [ ] 다섯 기능 구역이 라벨 없이도 구분된다.
- [ ] 직원 3~5명과 선택 표시가 올라갈 바닥 여백이 있다.
- [ ] 시설, 캐릭터, FX와 HUD가 독립 레이어로 관리된다.
- [ ] 시설 업그레이드 후에도 구역 위치와 기능 인지가 유지된다.
- [ ] 텍스트와 수치가 배경 이미지에 포함되지 않는다.
- [ ] 데스크톱 1280×720과 모바일 800×360 가로에서 핵심 구역이 가려지지 않는다.
