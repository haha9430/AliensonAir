# 아키텍처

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
- 튜토리얼과 스토리 진행도
- 편성 정보와 최근 공연 결과

### 일시적 UI 상태

- 열린 패널과 선택된 탭
- 툴팁과 모달
- 로딩 표시
- 현재 애니메이션 단계

일시적 UI 상태는 세이브하지 않는다. Phaser의 Sprite, Scene, Tween 객체도 저장소에 넣지 않는다.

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

