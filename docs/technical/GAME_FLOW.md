# 게임 흐름

> Last Synced: 2026-08-09

## 전체

```mermaid
stateDiagram-v2
    [*] --> Title
    Title --> Prologue
    Title --> OfficeHub: Continue
    Prologue --> OfficeHub: Cut 16 / Skip
    OfficeHub --> Planning
    OfficeHub --> Production
    OfficeHub --> Staff
    OfficeHub --> Scouting
    OfficeHub --> Shop
    OfficeHub --> EndDay
    Planning --> OfficeHub
    Production --> OfficeHub
    Staff --> OfficeHub
    Scouting --> OfficeHub
    Shop --> OfficeHub
    EndDay --> OfficeHub: Next day
```

## 핵심 원칙

- Office Hub 이후 고정된 화면 순서가 없다.
- 모든 기능은 완료·취소 후 Office Hub로 돌아간다.
- 준비 → 제작 → 성과 → 성장은 의존 관계이지 화면 강제가 아니다.
- 새 게임은 창립 외계인 3명이 모두 합류한 Office Hub Day 1에서 일반 규칙으로 시작한다.
- 첫 출연자·기획·미팅·촬영·업로드 완료 여부를 별도 단계 상태로 저장하지 않는다.

## 하루

```text
Start Day
→ 상태·성과·오늘 할 일 갱신
→ 자유 행동 반복
→ End Day 선택
→ 경고·예상 정산
→ 비용·회복·성과·기간 정산
→ Auto Save
→ Next Day
```

## 콘텐츠

```text
Plan 확보
→ Shoot 가능
→ Raw Footage 생성
→ Upload / Edit / Promote / Hold / Reshoot
→ Performance 갱신
→ Result와 후속 선택
```

플레이어는 Plan 확보 후 바로 촬영할 필요가 없고, 원본 생성 후에도 즉시 업로드할 필요가 없다.

## 해금

| 조건 | 해금 |
|---|---|
| 프롤로그 컷 16 또는 건너뛰기 | 창립 외계인 3명이 합류한 Office Hub Day 1 |
| 첫 영상 업로드·정산 | 일반 스카우트 |
| 회사 레벨 | 시설 단계와 직원 슬롯 |
| 팬 | 협업, 후원과 특별 콘텐츠 |
| 평판 | 우수 후보와 방송 제휴 |
| 대표 시리즈 | 지역 촬영과 특별 라이브 |
