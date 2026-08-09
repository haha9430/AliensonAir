# 핵심 시스템 개요

> Last Synced: 2026-08-09

## 관계

```mermaid
flowchart TD
    Hub[Office Hub] --> Day[Day and Energy]
    Hub --> Staff[Staff and Relations]
    Staff --> Roster[Character Roster]
    Hub --> Content[Content Production]
    Hub --> Scout[Scouting]
    Hub --> Facility[Company and Facility]
    Content --> Result[Views Fans Revenue]
    Result --> Hub
```

## 책임

| 시스템 | 책임 |
|---|---|
| Office Hub | 공간 선택, 직원 선택, 패널과 알림의 공통 진입점 |
| Day and Energy | 날짜, 회사 에너지, 직원 체력, 오늘 할 일과 하루 종료 |
| Staff Growth | 인기·유머·카리스마·체력, 특성, 기분과 관계 |
| Character Roster | 7명의 정적 프로필, 초기 성향, 고유 특성, 개인 서사와 에셋 키 |
| Trend | 장르·길이·출연진·게시 전략의 임시 보정 |
| Content Production | 기획, 촬영, 원본, 게시 전략과 결과 계산 |
| Scouting | 후보 탐색, 면담, 계약과 팀 합류 |
| Company Facility | 직원 슬롯, 기능·행동 해금과 공간 변화 |

## 공통 원칙

- 시스템은 고정된 화면 순서를 만들지 않는다.
- 행동 가능 여부와 비용은 순수 TypeScript 규칙으로 계산한다.
- React와 Phaser는 같은 Zustand 상태를 읽고 명령만 전달한다.
- 성공과 실패 모두 다음 선택·이벤트를 생성한다.
- 결과에는 수치뿐 아니라 주요 원인을 기록한다.
- 캐릭터 표시 정보는 콘텐츠 정의에서 읽고 세이브·관계·편성은 안정적인 `character_XX` ID를 사용한다.
