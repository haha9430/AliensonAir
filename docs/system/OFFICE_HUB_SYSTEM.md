# 사무실 허브 시스템

> Last Synced: 2026-08-09

## 역할

Office Hub는 모든 일상 행동의 공통 진입점이며, 직원과 시설의 상태를 공간으로 보여주는 게임 보드다.

## 진입점

| 공간 | 기능 |
|---|---|
| 기획 데스크 | 트렌드 조사와 기획안 |
| 회의 공간 | 미팅, 훈련과 관계 |
| 촬영 스테이지 | 촬영과 재촬영 |
| 내 책상 | 현황, 저장과 하루 종료 |
| 관리 데스크 | 직원, 계약, 일정과 시설 |
| 배치 직원 | 선택, 대화와 즉시 행동 |

하단의 기획·촬영·외계인·행동·상점은 동일 기능의 빠른 접근 경로다.

## 상호작용 상태

- available: 실행 가능
- selected: 우측 정보와 관련 행동 표시
- disabled: 부족 자원·잠금 이유 표시
- working: 직원 또는 시설 사용 중
- alert: 새 항목, 마감 또는 위험

## 상태 소유권

- Zustand: 선택 직원 ID, 열린 패널, 게임 자원과 도메인 상태
- Phaser: 오브젝트 표시, 애니메이션, 히트 영역과 카메라
- React: HUD, 패널, 툴팁, 확인과 오류 UI
- 도메인: 행동 가능 여부, 비용과 결과

## 규칙

- Phaser 오브젝트 클릭과 하단 메뉴는 같은 명령을 호출한다.
- 패널을 닫으면 허브의 이전 선택을 복구한다.
- 시설 업그레이드가 배경·장비·직원 행동에 반영된다.
- UI 선택·호버·애니메이션 진행 상태는 세이브하지 않는다.

## 구역 프로토타입

| 구역 ID | 기능 명령 |
|---|---|
| `zone_planning` | `planning` |
| `zone_meeting` | `staff` |
| `zone_shooting` | `filming` |
| `zone_owner` | `company-summary` 패널 |
| `zone_management` | `actions` |

- 히트 영역 좌표와 우선순위는 `src/content/officeZones.ts`의 1280×720 기준 데이터 한 곳에서 관리한다.
- 상태는 `default`, `hover/focus`, `selected`, `disabled`, `alert`, `working`을 지원한다.
- 일반 구역은 `hub-system:open`으로 Zustand `openHubSystem`을 호출하고, 내 책상은 `hub-panel:open`으로 회사 현황 패널을 연다.
- 선택, 잠금, 튜토리얼 강조와 작업 중 여부는 Zustand 상태를 `office-zone:sync`로 전달해 표시한다.
- hover는 포인터 피드백일 뿐 저장하거나 게임 진행 상태로 취급하지 않는다.
- 최종 메뉴 ID는 `planning / filming / staff / actions / shop`이며 `staff`는 UI에서 `외계인`으로 표시한다.
- `information` 메뉴는 제거하고 직원 상세는 외계인, 회사 현황은 내 책상, 공연 기록은 촬영으로 이동한다.
- 상점은 품목·가격·구매 규칙이 없어 의도적으로 비활성 잠금 상태로 표시하며 패널을 열지 않는다.
- 개발 환경의 `?debugZones=1` 또는 `F8`로 구역 경계·ID·우선순위를 검수한다.

## 직원 표시 런타임

- 직원의 `idle / planning / meeting / shooting / managing / resting / away`는 직업이나 고정 역할이 아니라 현재 화면 상태에서 계산한 일시적 프레젠테이션 상태다.
- 현재 상태로 행동을 판단할 수 없으면 selector에서만 `idle`을 기본값으로 사용하며 세이브에 영구 필드를 추가하지 않는다.
- 고용 목록 순서를 안정적으로 유지하고 기본 최대 3명만 표시한다. `away`와 미고용 후보는 Scene에 생성하지 않는다.
- 배치는 `현재 행동 → 연결 구역의 빈 전용 앵커 → 같은 구역 대기 앵커 → 전역 idle 앵커` 순서다.
- Phaser `StaffActor`는 공식 캐릭터 원본 이미지 카드, 위치, Tween과 포인터 입력만 담당한다. 직원 상태와 선택의 기준은 Zustand다. 이미지 비율은 3:2로 유지한다.
- React 접근성 버튼과 Phaser 직원 엔티티는 같은 `office-staff:layout-sync` 배치 결과를 사용한다.
- 직원 좌표, 포커스와 Tween 진행률은 세이브하지 않는다.

휴식 성공 시 `office-staff:rest`가 실제 회복량만 전달하고 `StaffActor`가 임시 휴식 앵커 연출을 담당한다. 결과 계산과 자원 변경은 Phaser에서 하지 않는다. 세부 규칙은 [직원 휴식 시스템](STAFF_REST_SYSTEM.md)을 따른다.
