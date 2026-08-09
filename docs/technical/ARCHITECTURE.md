# 기술 아키텍처

> Last Synced: 2026-08-09

## 스택

- TypeScript, React, Phaser, Vite
- Zustand 단일 공통 상태
- JSON + Zod 콘텐츠 데이터
- IndexedDB 세이브, localStorage 옵션
- Vitest + Playwright

## 레이어

```text
content JSON ──Zod──▶ domain rules
                       │
                 application commands
                       │
                Zustand shared store
                 ┌─────┴─────┐
              React UI     Phaser scenes
```

## 의존성 규칙

- `domain`은 React, Phaser, Zustand, DOM, IndexedDB와 localStorage에 의존하지 않는다.
- React 컴포넌트와 Phaser Scene에 비용·성과·성장 계산을 작성하지 않는다.
- 콘텐츠 JSON은 Zod 검증 후 도메인에 전달한다.
- React와 Phaser가 각자 게임 상태의 복사본을 소유하지 않는다.

## 문서와 런타임 경계

```text
Notion GDD
    │ 동기화
    ▼
docs/design · docs/systems · docs/technical · docs/art
    │ 구현 기준
    ▼
src/content/data ──Zod──▶ domain rules
```

- `docs`는 사람과 개발 에이전트가 읽는 설계 기준이며 애플리케이션 코드에서 import하지 않는다.
- 게임이 직접 읽는 캐릭터·트렌드·기획안 정의는 `src/content/data`의 JSON 또는 TypeScript 데이터로 별도 작성한다.
- `docs/design/characters`의 캐릭터 문서는 의도와 서사를 설명하고 `src/content/data/staff/character_XX.json`은 런타임 수치와 ID를 제공한다.
- `docs/design/characters/character_main.md`의 인간 주인공은 플레이어 대리인이며 직원 데이터·계약·수용 한도에 포함하지 않는다.
- `art-source`는 원화·편집 원본·참조 자료, `public/assets`는 게임에서 실제 로드하는 승인 에셋으로 분리한다.
- Notion과 Markdown이 충돌하면 Notion을 기준으로 Markdown을 갱신하고, Markdown과 코드가 충돌하면 기획 변경 여부를 확인한 뒤 코드·데이터를 수정한다.

## 주요 모듈

| 모듈 | 책임 |
|---|---|
| `domain/day` | 날짜, 에너지, 하루 시작·종료 |
| `domain/staff` | 능력치, 체력, 관계와 성장 |
| `domain/content` | 기획, 촬영, 게시 전략과 성과 |
| `domain/scouting` | 후보, 면담과 계약 |
| `domain/facility` | 해금, 업그레이드와 효과 |
| `application/commands` | UI·Scene 명령을 도메인 호출로 연결 |
| `store` | 영속 게임 상태와 UI 선택 상태 |
| `ui` | HUD, 패널, 결과와 접근성 |
| `game` | Office Hub, 직원 행동, 촬영 연출 |

## 새 게임 부트스트랩

1. 새 게임은 16컷 `PrologueScene` 또는 건너뛰기에서 시작한다.
2. 컷 16의 타이틀 입력 이후 초기 세이브를 생성하고 `OfficeHubScene` Day 1로 이동한다.
3. 초기 로스터에는 `character_01`, `character_04`, `character_05`가 이미 고용된 상태로 존재한다.
4. 첫 기획·미팅·촬영·업로드를 위한 별도 Scene이나 단계 상태는 만들지 않는다.
5. 일반 스카우트 해금은 첫 업로드 정산이라는 도메인 조건으로 처리하며 화면 안내 완료 여부와 결합하지 않는다.

## Office Hub 동기화

- Phaser 오브젝트 클릭과 React 하단 메뉴는 동일한 command ID를 호출한다.
- 선택 직원 ID와 열린 기능은 store에 둔다.
- 오브젝트 애니메이션과 카메라 상태는 Phaser에 둔다.
- 패널을 닫으면 store의 허브 선택 상태를 이용해 장면을 복구한다.

## 콘텐츠 제작 처리

1. UI가 기획·출연진·게시 전략 command를 생성한다.
2. application이 도메인 규칙으로 비용과 요구 조건을 검증한다.
3. domain이 에너지·체력을 차감하고 원본·성과·원인 데이터를 반환한다.
4. store가 영속 상태를 갱신한다.
5. Phaser가 연출 큐를 재생하고 React가 결과를 표시한다.

## 테스트 가능성

- 날짜·행동·촬영·업로드·정산은 Phaser 없이 실행 가능해야 한다.
- 시간, 난수와 ID 생성기는 주입한다.
- 결과에는 재현 가능한 seed와 원인 목록을 남긴다.
