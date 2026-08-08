# 콘텐츠 스키마

## 목적

직원, 트렌드, 공연 코너, 시설과 이벤트를 JSON으로 작성하고 Zod로 검증한다. 콘텐츠 수정이 게임 코드 수정으로 이어지지 않도록 하는 것이 목표다.

## 공통 규칙

- 모든 레코드는 변경되지 않는 `id`를 가진다.
- ID는 영문 소문자와 숫자, 밑줄만 사용한다.
- 표시 이름은 `nameKey`, 설명은 `descriptionKey`로 분리할 수 있다.
- 숫자 범위와 참조 ID는 검증한다.
- 삭제된 콘텐츠 ID는 즉시 재사용하지 않는다.
- JSON에는 함수, 계산식 문자열, 에셋 절대 경로를 넣지 않는다.

## 직원

```ts
interface StaffDefinition {
  id: string;
  name: string;
  species: string;
  biography: string;
  initialStats: Record<StatKey, number>;
  traitIds: string[];
  meetingEventIds: string[];
  assetKey: string;
  scoutWeight: number;
  unlockCondition?: Condition;
}
```

```json
{
  "id": "staff_glim_001",
  "name": "글림",
  "species": "광자계 외계인",
  "biography": "긴장하면 몸에서 빛이 새어 나온다.",
  "initialStats": {
    "wit": 4,
    "expression": 7,
    "timing": 5,
    "adaptability": 6
  },
  "traitIds": ["trait_glow_when_nervous"],
  "meetingEventIds": ["event_meeting_glim_01"],
  "assetKey": "staff_glim",
  "scoutWeight": 100
}
```

능력치 이름과 개수는 밸런스 설계 확정 시 변경할 수 있다. 직원 정의에는 고정 역할 필드를 두지 않는다.

## 트렌드

```ts
interface TrendDefinition {
  id: string;
  name: string;
  tags: string[];
  durationSeasons: number;
  modifiers: TrendModifier[];
  specialEffectIds: string[];
  audienceTypeWeights: Record<string, number>;
}

interface TrendModifier {
  target: StatKey | "act_tag" | "audience_tag";
  operator: "add" | "multiply" | "threshold_bonus";
  value: number;
  condition?: Condition;
}
```

트렌드는 기본 능력치를 직접 덮어쓰지 않는다. 공연 계산 시 보정치를 적용하고 결과 화면에 원인을 기록한다.

## 공연 코너

```ts
interface ComedyActDefinition {
  id: string;
  name: string;
  tags: string[];
  performerCount: { min: number; max: number };
  duration: number;
  baseCost: number;
  statWeights: Partial<Record<StatKey, number>>;
  risk: number;
  requiredFacilityIds?: string[];
  unlockCondition?: Condition;
}
```

## 시설

```ts
interface FacilityDefinition {
  id: string;
  name: string;
  category: "office" | "training" | "stage" | "production";
  levels: FacilityLevel[];
  unlockCondition?: Condition;
}

interface FacilityLevel {
  level: number;
  price: number;
  effectIds: string[];
  assetKey: string;
}
```

## 이벤트

```ts
interface EventDefinition {
  id: string;
  category: "story" | "staff" | "performance" | "company";
  trigger: Condition;
  priority: number;
  once: boolean;
  nodes: EventNode[];
}

interface EventNode {
  id: string;
  speaker?: string;
  text: string;
  choices?: EventChoice[];
  nextNodeId?: string;
}

interface EventChoice {
  id: string;
  label: string;
  effects: Effect[];
  nextNodeId?: string;
}
```

## 조건과 효과

조건과 효과는 허용된 타입을 구분된 유니온으로 정의한다.

```ts
type Condition =
  | { type: "flag"; key: string; value: boolean }
  | { type: "resource_min"; resource: "money" | "reputation" | "fans"; value: number }
  | { type: "staff_stat_min"; staffId: string; stat: StatKey; value: number }
  | { type: "season"; value: number };

type Effect =
  | { type: "resource_change"; resource: "money" | "reputation" | "fans"; value: number }
  | { type: "staff_stat_change"; staffId: string; stat: StatKey; value: number }
  | { type: "relationship_change"; staffId: string; value: number }
  | { type: "set_flag"; key: string; value: boolean };
```

## 참조 검증

Zod의 개별 형식 검증 후 별도 검사 스크립트에서 다음을 확인한다.

- 중복 ID
- 존재하지 않는 직원, 시설, 이벤트, 에셋 참조
- 끊어진 이벤트 노드
- 순환이 허용되지 않은 이벤트 흐름
- 해금할 수 없는 콘텐츠
- 음수 가격과 잘못된 능력치 범위
- 튜토리얼 단계 누락

튜토리얼 단계는 콘텐츠 학습 순서와 해금 조건을 나타내며 화면 라우트를 뜻하지 않는다. 대상 시스템 메뉴와 강조 UI를 참조할 수 있지만, 메뉴를 자동으로 열거나 패널 닫기만으로 단계를 완료하도록 정의하지 않는다.

## 콘텐츠 변경 절차

1. JSON 수정
2. `npm run validate:content`
3. 관련 단위 테스트 실행
4. 개발 빌드에서 실제 화면 확인
5. 세이브 호환성에 영향이 있으면 버전과 마이그레이션 추가
