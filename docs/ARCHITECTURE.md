# 아키텍처

캐릭터 특성 및 스카우트 조건은 React 컴포넌트가 아닌 `src/content` JSON과 `src/domain/services`의 순수 계산기가 소유한다. Zustand는 실제 직원·회사·일정·업로드 이력만 저장하고 현재 특성 효과와 해금 여부는 selector/서비스에서 계산한다. React는 계산 결과의 modifier breakdown과 진행도를 렌더링하며 Phaser는 해당 값을 별도 보유하지 않는다.

## 목표

`Aliens on Air`는 React 기반 관리 UI와 Phaser 기반 게임 장면을 결합한다. 게임 계산은 두 렌더링 계층에서 분리해 테스트 가능하고 데이터 중심으로 유지한다.

## 계층

| 계층 | 책임 | 의존 가능 대상 |
|---|---|---|
| `content` | 정적 기획 데이터 | `schemas` |
| `schemas` | JSON과 세이브 검증 | Zod, `domain/models` |
| `domain` | 규칙, 계산, 결과 생성 | 표준 TypeScript |
| `store` | 런타임 상태와 액션 | `domain`, `content` |
| `persistence` | 저장, 로드, 마이그레이션 | `store`, `schemas` |
| `features` | React 관리 화면 | `store`, `components` |
| `game` | Phaser 장면과 연출 | `store`, 이벤트 브리지 |
| `app` | 전체 조립과 화면 정책 | 모든 상위 UI 계층 |

의존 방향은 위 표의 아래쪽에서 위쪽으로만 흐른다. `domain`은 React, Phaser, Zustand, 브라우저 저장 API를 참조하지 않는다.

## 실행 흐름

```mermaid
flowchart TD
    Content["JSON 콘텐츠"] --> Validation["Zod 검증"]
    Validation --> Store["Zustand 상태"]
    Store --> React["React 관리 UI"]
    Store --> Phaser["Phaser 장면"]
    React --> Action["게임 액션"]
    Phaser --> Action
    Action --> Domain["도메인 계산"]
    Domain --> Store
    Store --> Save["IndexedDB 저장"]
```

## 상태 소유권

### 영속 게임 상태

- 회사 자금, 평판, 팬
- 날짜, 시즌, 현재 트렌드
- 직원 능력치, 피로도, 관계, 경험치
- 시설 단계와 해금 상태
- 프롤로그 완료·건너뛰기·다시 보기의 최소 스토리 상태
- 편성 정보와 최근 공연 결과

### 일시적 UI 상태

- 현재 선택된 시스템 메뉴
- 열린 패널과 선택된 탭
- 목표 패널의 열림 상태
- 모바일 메뉴 표시 상태
- 툴팁과 모달
- 로딩 표시
- 현재 애니메이션 단계

일시적 UI 상태는 세이브하지 않는다. Phaser의 Sprite, Scene, Tween 객체도 저장소에 넣지 않는다.

## `OfficeHub` 구성 책임

프롤로그 컷신 종료 후 `OfficeHub`가 게임 플레이의 기본 화면이 된다. 시스템별 UI는 독립된 선형 페이지가 아니라 사무실 위에 열리는 공통 `SystemPanel` 규칙을 따른다.

| 개념 | 책임 |
|---|---|
| `OfficeHub` | Phaser 사무실과 공통 React UI를 조합하는 기본 허브 |
| `HubStatusBar` | 날짜, 시즌, 자금과 필요한 경우 행동 가능량 표시 |
| `CurrentObjectivePanel` | 공연 준비, 선택형 운영 힌트, 트렌드와 스카우트 해금 조건 |
| `SystemNavigation` | 기획·촬영·외계인·행동·상점 메뉴와 상태 표시 |
| `SystemPanel` | 선택된 시스템의 검토·선택·확정 작업을 사무실 위에 표시 |
| `CompanySummaryBar` | 회사 경험치, 팬, 평판, 예상 성과와 다음 목표 표시 |
| `ProtagonistActor` | 직원과 분리된 인간 주인공 공식 원본 이미지 표현·선택 이벤트 |

`SystemPanel`을 닫으면 Phaser 사무실 인스턴스와 게임 진행 상태를 유지한 채 `OfficeHub`로 돌아온다. 촬영처럼 별도 Phaser 장면이 필요한 확정 action만 장면 전환 이벤트를 발생시킨다.

## `GameProgressStore`와 `UIStore`

두 이름은 상태 책임의 개념적 경계다. 실제 구현은 하나의 Zustand 저장소 안의 분리된 slice 또는 별도 store로 구성할 수 있지만 게임 진행 데이터의 단일 기준은 반드시 하나여야 한다.

### `GameProgressStore`

- 날짜, 시즌, 자금, 팬, 평판과 회사 경험치
- 직원, 능력치, 컨디션과 관계
- 현재 트렌드
- 공연 편성과 결과
- 시설 상태
- 시스템 해금
- 프롤로그 완료·건너뛰기·다시 보기 상태

영속 저장 대상이며 `domain`의 검증된 action 결과로만 변경한다.

### `UIStore`

- 현재 선택된 시스템
- 현재 열린 패널과 탭
- 패널 안의 확정 전 선택 초안
- 목표 패널의 열림 상태
- 모바일 메뉴 표시 상태
- 모달, 툴팁과 포커스 복귀 위치

기본적으로 저장하지 않으며 메뉴 열기, 패널 닫기와 탭 변경은 이 상태만 변경한다. UI action이 날짜·자금·직원 데이터를 직접 수정해서는 안 된다.

## 허브 action 흐름

```mermaid
flowchart LR
    Nav["SystemNavigation 선택"] --> UI["UIStore: SystemPanel 열기"]
    UI --> Draft["검토·선택 초안"]
    Draft -->|취소·닫기| Hub["OfficeHub 복귀"]
    Draft -->|확정| Domain["domain action 검증·계산"]
    Domain --> Progress["GameProgressStore 변경"]
    Progress --> Save["안정 시점 자동 저장"]
    Progress --> Result["결과 표시"]
    Result --> Hub
```

- 시스템 메뉴를 선택하거나 패널을 닫는 것만으로 날짜, 자원 또는 게임 진행이 바뀌지 않는다.
- 직원 고용, 미팅 실행, 훈련·휴식, 편성 확정, 촬영 시작, 정산, 시설 업그레이드와 날짜 진행 같은 확정 action만 게임 진행 상태를 바꾼다.
- 단계형 튜토리얼 상태는 존재하지 않는다. 일반 도메인 조건과 패널별 실패 이유가 행동 가능 여부를 설명한다.

## React와 Phaser 연결

`GameShell`이 Phaser 인스턴스의 생명주기를 소유한다. 두 계층은 타입이 지정된 이벤트만 주고받는다.

```ts
type GameEventMap = {
  "scene:ready": { scene: string };
  "staff:selected": { staffId: string };
  "performance:cue": { cueId: string };
  "performance:finished": { performanceId: string };
};
```

- React → Phaser: 장면 전환, 연출 시작, 선택된 캐릭터 강조
- Phaser → React: 장면 준비 완료, 오브젝트 선택, 연출 종료
- 게임 결과 계산: 이벤트 브리지가 아니라 `domain`과 store action에서 처리

허브가 열린 동안 사무실 배경과 직원 연출은 Phaser가 유지하고, 상단·좌측·우측·하단 UI와 중앙 `SystemPanel`은 React가 담당한다. 이미지 안에 상태 텍스트나 게임 수치를 합성하지 않는다.

## 공연 처리 순서

1. React 편성 화면이 `PerformancePlan`을 생성한다.
2. Zod 또는 도메인 검증으로 필수 조건을 확인한다.
3. `performanceSimulator`가 시드와 계획을 받아 예상 가능한 결과를 만든다.
4. Zustand가 결과와 진행 상태를 저장한다.
5. Phaser가 결과의 큐 목록을 시각적으로 재생한다.
6. React가 실시간 선택 이벤트를 오버레이한다.
7. 연출 종료 후 정산 화면이 이미 계산된 결과를 표시한다.

## 오류 처리

- 콘텐츠 오류: 개발 빌드와 CI에서 즉시 실패
- 저장 오류: 플레이를 중단하지 않고 재시도와 내보내기 안내
- 에셋 오류: 대체 이미지와 오류 로그 사용
- 장면 오류: React 오류 화면으로 복귀하고 마지막 자동 저장 유지

## 성능 기준

- React는 selector를 사용해 필요한 상태만 구독한다.
- Phaser 리소스는 장면 단위로 지연 로드한다.
- 큰 배경과 음원은 초기 번들에 포함하지 않는다.
- 모바일은 효과 품질 단계를 제공한다.
- 탭 비활성화와 백그라운드 전환 시 시뮬레이션 시간을 정지한다.

## 완료 조건

- 공연 계산을 Phaser 없이 단위 테스트할 수 있다.
- React와 Phaser 중 어느 쪽도 동일한 게임 상태를 별도로 소유하지 않는다.
- 콘텐츠 JSON 오류가 배포 전에 검출된다.
- 저장 데이터 버전이 바뀌어도 마이그레이션할 수 있다.
