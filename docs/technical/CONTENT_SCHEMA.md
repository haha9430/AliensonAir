# 콘텐츠 및 상태 스키마

> Last Synced: 2026-08-09

## 원칙

- 정적 정의는 JSON + Zod로 검증한다.
- 플레이 상태와 정적 콘텐츠 ID를 분리한다.
- 역할을 고정하는 `staffRole` 필드를 두지 않는다.
- 모든 ID는 문자열이며 파일 간 참조 무결성을 검사한다.

## 정적 콘텐츠

```ts
type StaffDefinition = {
  id: string;
  name: string;
  workingTitle?: string;
  species: string;
  archetype: string;
  introduction: "founder" | "early_scout" | "mid_scout" | "late_scout";
  mvpIncluded: boolean;
  baseStats: { popularity: number; humor: number; charisma: number };
  maxStamina: number;
  traitIds: string[];
  contentAffinity: Record<string, number>;
  personality: string[];
  speechStyle: string[];
  personalGoalId?: string;
  relationshipSeedByStaffId?: Record<string, number>;
  assetKey: string;
};

type ContentPlanDefinition = {
  id: string;
  title: string;
  genreId: string;
  length: "short" | "standard" | "long";
  targetAudienceIds: string[];
  freshnessCost: number;
  requirements: Requirement[];
};

type ActionDefinition = {
  id: string;
  companyEnergyCost: number;
  staffStaminaCost?: number;
  requirements: Requirement[];
  effects: Effect[];
};
```

그 밖의 정의:

- `TrendDefinition`
- `DailyGoalDefinition`
- `FacilityDefinition`
- `ScoutRouteDefinition`
- `EventDefinition`
- `ItemDefinition`

## 플레이 상태

```ts
type GameState = {
  schemaVersion: number;
  day: GameDayState;
  company: CompanyState;
  staff: Record<string, StaffState>;
  plans: ContentPlanState[];
  footage: RawFootageState[];
  videos: PublishedVideoState[];
  dailyGoals: DailyGoalState[];
  facilities: Record<string, FacilityState>;
  trends: TrendState[];
  scouting: ScoutingState;
  story: StoryState;
};

type StoryState = {
  prologueCompleted: boolean;
  prologueSkipped: boolean;
  unlockedEventIds: string[];
  completedEventIds: string[];
};

type GameDayState = {
  dayNumber: number;
  currentEnergy: number;
  maxEnergy: number;
};

type StaffState = {
  staffId: string;
  level: number;
  popularity: number;
  humor: number;
  charisma: number;
  currentStamina: number;
  mood: number;
  confidence: number;
  trust: number;
  personalEventStep: number;
  relationshipByStaffId: Record<string, number>;
};
```

## 캐릭터 ID와 파일

| 정의 ID | 정의 파일 | 원화 레퍼런스 |
|---|---|---|
| `character_01` | `src/content/data/staff/character_01.json` | `art-source/characters/references/character_01.png` |
| `character_02` | `src/content/data/staff/character_02.json` | `art-source/characters/references/character_02.png` |
| `character_03` | `src/content/data/staff/character_03.json` | `art-source/characters/references/character_03.png` |
| `character_04` | `src/content/data/staff/character_04.json` | `art-source/characters/references/character_04.png` |
| `character_05` | `src/content/data/staff/character_05.json` | `art-source/characters/references/character_05.png` |
| `character_06` | `src/content/data/staff/character_06.json` | `art-source/characters/references/character_06.png` |
| `character_07` | `src/content/data/staff/character_07.json` | `art-source/characters/references/character_07.png` |

- `name`은 확정된 게임 표시 이름이며, 확정 전에는 `workingTitle`을 UI 디버그용으로 사용한다.
- 파일명과 `id`는 정식 이름이 확정되어도 변경하지 않는다.
- `archetype`은 콘텐츠 설명과 검색용 메타데이터이며 행동 가능 여부를 제한하지 않는다.
- `character_01`, `character_04`, `character_05`의 `introduction`은 `founder`이며 새 게임 생성 시 계약 없이 모두 고용한다.
- 인간 주인공 `character_main`은 `StaffDefinition`과 `StaffState`를 만들지 않으며 별도 플레이어 프레젠테이션 데이터로 관리한다.

## 영상 상태

```ts
type RawFootageState = {
  id: string;
  planId: string;
  castIds: string[];
  quality: number;
  accidentIds: string[];
  createdDay: number;
};

type PublishedVideoState = {
  id: string;
  footageId: string;
  strategy: "instant" | "edited" | "promoted";
  views: number;
  retention: number;
  fanGain: number;
  revenue: number;
  reputationDelta: number;
  reasonCodes: string[];
};
```

## 검증

- 수치 범위와 현재값 ≤ 최대값
- 참조 ID 존재 여부
- 기획 요구 조건과 출연진 수
- 행동 비용 음수 금지
- 오늘 할 일 보상과 조건의 유효성
- 저장 마이그레이션 테스트 fixture 제공
- 7개 직원 정의의 중복 ID·누락 에셋·관계 대상 자기 참조 검사
- MVP 정의가 창립 멤버 3명과 첫 스카우트 1명으로 구성되는지 검사
- 정상 재생과 건너뛰기가 동일한 창립 멤버·자원·Day 1 상태를 생성하는지 검사
- 단계형 첫 행동 상태나 화면 강조 상태가 세이브 스키마에 포함되지 않는지 검사
