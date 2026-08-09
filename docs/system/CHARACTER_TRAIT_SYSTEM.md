# 캐릭터 특성 시스템

## 책임

캐릭터 특성은 `src/content/traits.json`에서 정의하고 `src/domain/services/traitSystem.ts`가 계산한다. React는 계산 결과의 `modifiers`를 표시할 뿐 수식을 다시 구현하지 않는다. 이름·효과·수치는 모두 provisional이다.

## 계산 순서

1. 기본 능력치와 영구 성장값
2. 캐릭터 특성 modifier
3. 콘텐츠 태그 및 시즌 트렌드 가중치
4. 기분·자신감·피로 보정
5. clamp와 반올림

효과는 `priority → traitId → effectId` 순으로 적용해 같은 입력에서 같은 결과를 만든다. 각 modifier는 source, target, operation, value, before와 after를 기록한다. 기획 예상치와 실제 공연은 같은 특성 계산기를 사용한다.

## 데이터 계약

```ts
interface TraitDefinition {
  id: string;
  name: string;
  description: string;
  effectStatus: "provisional" | "final";
  effects: TraitEffectDefinition[];
  deferredEffectDescriptions: string[];
}
```

효과는 `trigger`, `condition`, `target`, `scope`, `operation`, `value`, `priority`, `implementationStatus`와 UI 설명을 가진다. 지원 trigger는 유효 능력치, 미팅 결과와 공연 결과다. 지원 조건은 항상 발동, 콘텐츠 태그, 출연 인원, 예상 성과 상한과 대상 값 비교다.

## 7인 provisional 효과

| ID | 특성 | 현재 활성 효과 | 후속 연결 |
|---|---|---|---|
| `character_01` | 무대 장악 | 토크·상황극 카리스마 기여 +8% | 없음 |
| `character_02` | 광합성 회복 | 긍정적 미팅 기분 회복 +10% | 휴식 회복 |
| `character_03` | 스타 아우라 | 인기 기여 +8%, 촬영 피로 +10% | 품질 미달 관계 손실 |
| `character_04` | 유행 포착 | 리액션·음악·실험 유머 기여 +8% | 반복 트렌드 감소 |
| `character_05` | 현장 적응 | 가장 낮은 핵심 능력치 기여 +5 | 출연진 이력 기반 적응 |
| `character_06` | 분위기 완충 | 2인 이상 촬영 팀 피로 -10% | 관계 갈등 위험 |
| `character_07` | 대기만성 | 예상 상한 55 이하 직원 경험치 +15% | 실패 자신감 손실 완화 |

현재 튜토리얼은 1인 촬영만 지원하므로 `character_06`의 팀 효과는 계산 계약과 테스트가 준비되어 있으나 2인 편성 전에는 발동하지 않는다. `character_02`의 `rest_recovery` 효과는 휴식 기본 회복 20을 22로 보정하며 breakdown에 기록한다. 반복 트렌드·출연 관계·실패 등 현재 없는 시스템은 적용된 것처럼 표시하지 않는다.

## 밸런스 조정

수치와 발동 조건은 `src/content/traits.json`만 수정한다. 새 target 또는 condition 종류가 필요한 경우 Zod 스키마, 공용 계산기와 breakdown 테스트를 함께 추가한다.

