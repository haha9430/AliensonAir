# 콘텐츠 스키마

## 공식 직원 콘텐츠

직원 콘텐츠의 단일 기준은 `src/content/staff.json`이며 Zod로 검증한다.

```ts
type CharacterNameStatus = "provisional" | "final";
type CharacterAvailability = "initial_candidate" | "first_scout" | "mid_game" | "late_game";

interface StaffDefinition {
  id: `character_0${1 | 2 | 3 | 4 | 5 | 6 | 7}`;
  name: string;
  nameStatus: CharacterNameStatus;
  species: string;
  biography: string;
  availability: CharacterAvailability;
  initialStats: { popularity: number; humor: number; charisma: number };
  maxStamina: number;
  balanceStatus: "provisional" | "final";
  traitName: string;
  traitDescription: string;
  preferredContentTags: string[];
  traitIds: string[];
  meetingEventIds: string[];
  assetKey: string;
  scoutWeight: number;
}
```

## 현재 검증 규칙

- 공식 직원은 정확히 `character_01~07`의 7명
- `id`와 `assetKey` 일치 및 중복 금지
- 초기 후보는 01·04·05, 첫 일반 스카우트는 02
- 06·07은 `mid_game`, 03은 `late_game`
- 모든 이름과 초기 밸런스는 `provisional`
- 원화 참조는 `art-source/characters/references/{character_id}.png`
- 직원 정의에 고정 역할 필드 금지
- 특성 효과와 해금 수치는 별도 콘텐츠에서 `provisional`로 명시

## 특성 콘텐츠

`src/content/traits.json`은 7개 특성의 발동 시점, 조건, 대상, 범위, 연산과 수치를 정의한다. `effectStatus`는 현재 모두 `provisional`이다. 활성 효과와 아직 시스템이 없어 연결하지 못한 효과를 `implementationStatus`, `deferredEffectDescriptions`로 구분한다.

```ts
interface TraitEffectDefinition {
  id: string;
  trigger: "effective_stats" | "meeting_result" | "performance_result";
  condition: TraitCondition;
  target: string;
  scope: "self" | "team";
  operation: "add" | "multiply";
  value: number;
  priority: number;
  uiDescription: string;
  implementationStatus: "active" | "deferred";
}
```

## 스카우트 해금 콘텐츠

`src/content/scoutUnlocks.json`은 캐릭터별 재귀 `all`/`any` 조건을 정의한다. leaf 조건은 `day`, `fans`, `uploads`, `hired_staff`, `tutorial_step`과 비교 연산자를 사용한다. 현재 세이브에 없는 값은 조건으로 추가하지 않는다.

## 스카우트 계약 콘텐츠

`src/content/scoutContracts.json`은 초기 무료 계약과 일반 계약의 비용을 정의한다. 초기 후보는 무료 계약과 튜토리얼 종료 후 재등장 계약이 모두 있어 캐릭터별 항목이 중복될 수 있으므로 안정적인 계약 ID를 별도로 사용한다.

```ts
interface ScoutContractDefinition {
  id: string;
  characterId: `character_0${1 | 2 | 3 | 4 | 5 | 6 | 7}`;
  contractCost: number;
  costStatus: "provisional" | "final";
  contractType: "initial" | "standard";
  condition?: ScoutUnlockCondition;
}
```

- 계약 비용은 0 이상의 정수다.
- 현재 계약 10개와 모든 `costStatus: provisional`을 빌드 전에 검증한다.
- 재등장 초기 후보의 추가 조건처럼 캐릭터 해금과 별개인 조건만 `condition`에 둔다.
- 고용 여부, 계약 가능 여부와 자금 부족은 콘텐츠에 저장하지 않고 현재 게임 상태에서 계산한다.

밸런스 조정은 `traits.json`, `scoutUnlocks.json`, `scoutContracts.json`만 수정하고 `npm run validate:content`와 관련 테스트를 실행한다.

## 직원 행동 콘텐츠

`staffActions.json`은 즉시 행동의 비용과 기본 효과를 정의한다. 현재 `rest`는 `status`, `companyEnergyCost`, `baseStaminaRecovery`, `target`을 가지며 provisional 기준은 에너지 5와 체력 20이다. 특성 보정은 `traits.json`의 `rest_recovery / rest.staminaRecovery` 효과로 분리하고 UI에 수치를 복제하지 않는다.

## 능력치와 체력

기본 능력치는 인기·유머·카리스마다. 체력 최대값은 캐릭터 정의와 런타임 직원 상태에 저장하고 현재값은 피로에서 계산한다. 트렌드와 공연 코너의 `statWeights`도 같은 세 키를 사용한다.

## 에셋 경로 계약

```text
art-source/characters/references/{character_id}.png
public/assets/characters/portraits/{character_id}/
public/assets/characters/office/{character_id}/
```

`art-source` 원화는 빌드 대상이 아니며 승인된 런타임 에셋이 준비되기 전에는 빈 파일이나 가짜 atlas를 만들지 않는다.

## 변경 절차

1. JSON 및 Zod 스키마 수정
2. `npm run validate:content`
3. 단위·통합 테스트
4. 세이브 호환성 변경 시 새 migration 추가
5. 데스크톱과 모바일 가로 화면 검수
