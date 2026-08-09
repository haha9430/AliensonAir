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
- 특성 효과의 확률과 보정값은 콘텐츠 데이터에서 임의 확정하지 않음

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
