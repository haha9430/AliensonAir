# 직원 휴식 시스템

## 책임과 자원 경계

휴식은 예약 작업이 아니라 즉시 확정되는 Office Hub 행동이다. 회사 에너지는 하루의 공용 행동 자원이고, 직원 체력은 개인 상태다. 회사 에너지는 `company.energy.current/max`로 저장한다. 직원 현재 체력은 저장하지 않으며 다음 단일 기준으로 계산한다.

```text
currentStamina = clamp(maxStamina - fatigue, 0, maxStamina)
```

## provisional 콘텐츠

`src/content/staffActions.json`의 `rest`가 휴식 규칙의 단일 기준이다.

| 값 | provisional 기준 |
|---|---:|
| 회사 에너지 비용 | 5 |
| 기본 체력 회복 | 20 |
| 대상 | 선택한 직원 1명 |
| 하루 사용 횟수 | 제한 없음 |

UI와 Zustand는 이 값을 다시 정의하지 않는다. 밸런스 조정은 콘텐츠와 검증 테스트를 함께 변경한다.

## 미리보기와 실행

`getRestPreview`와 `performStaffRest`가 동일한 계산기를 사용한다.

1. 기본 회복량
2. 캐릭터 특성 modifier
3. 상태 modifier(현재 없음)
4. 정수 반올림
5. 부족한 체력만큼 clamp
6. 최종 체력과 실제 회복량 계산

판정 순서는 `invalid_action_content → invalid_staff → not_hired → away → full_stamina → insufficient_company_energy`다. 성공 시 회사 에너지 차감과 `fatigue` 감소를 하나의 Zustand 갱신으로 반영한다. 실패하면 입력 상태 객체를 그대로 반환하며 실제 회복량이 0이면 비용을 내지 않는다.

## character_02 특성

`trait_photosynthesis_recovery`는 `rest_recovery / rest.staminaRecovery` modifier로 자기 휴식 회복량을 10% 높인다. 기본 20은 반올림 후 22가 된다. 최대 체력 초과분은 회복하지 않으며 breakdown에 적용 전후 값이 남는다. 기존 미팅 기분 회복 효과도 유지한다.

## Office Hub와 연출

- 우측 선택 외계인 패널과 행동 메뉴는 같은 `restStaff` action을 사용한다.
- 성공 결과만 `office-staff:rest` 이벤트로 Phaser에 전달한다.
- `StaffActor`는 임시 휴식 앵커로 이동하고 실제 회복량을 표시한 뒤 현재 배치로 복귀한다.
- 연출 위치, Tween, 타이머와 `resting` 상태는 저장하지 않는다.
- 모션 감소 환경에서는 이동을 생략하고 상태 텍스트만 표시한다.
- Office 동시 표시 한도는 회사의 전체 고용 한도가 아니다.

## 저장과 후속 연결

회사 에너지가 새 영구 상태이므로 세이브 v5에서 `company.energy`를 저장한다. v1~v4는 마이그레이션 시 provisional 기본값 `10/10`을 받는다. 직원 `fatigue`와 기존 진행 데이터는 그대로 유지한다. 현재 날짜 진행 action이 구현되지 않았으므로 에너지 일일 회복을 새로 위장하지 않으며, 날짜 시스템 도입 시 `max`까지 회복하는 규칙과 시설 보정을 별도 확정한다.

향후 휴게 시설은 비용 감소, 회복량 증가 또는 동시 휴식 같은 modifier 연결점만 제공한다. 이번 단계에는 시설 업그레이드, 자동·복수·예약 휴식과 일일 사용 횟수를 포함하지 않는다.
