# Aliens on Air

외계인 직원과 한 사무실에서 생활하며 영상 콘텐츠를 제작하는 캐릭터 중심 경영 시뮬레이션 웹 게임이다.

공식 캐릭터 콘텐츠는 `character_01`부터 `character_07`까지 7명으로 구성한다. 신규 게임은 16컷 프롤로그 뒤 `character_01`, `character_04`, `character_05`가 모두 창립 멤버로 합류한 Office Hub Day 1에서 시작한다. 첫 업로드 정산 후 첫 일반 스카우트 후보 `character_02`가 열린다. 현재 이름과 초기 밸런스는 모두 provisional이다.

인간 주인공 `character_main`은 직원이 아니라 플레이어 대리인이다. Office Hub에서 별도 fallback 엔티티와 접근성 경로를 사용하며 직원 로스터·능력치·고용 한도에 포함하지 않는다.

캐릭터 특성, 중·후반 스카우트 해금 조건, provisional 계약 비용과 휴식 행동은 각각 `src/content/traits.json`, `src/content/scoutUnlocks.json`, `src/content/scoutContracts.json`, `src/content/staffActions.json`에서 관리한다. 계산식은 공용 도메인 서비스가 적용하며 UI는 modifier breakdown, 해금 진행도와 행동 가능 사유를 표시한다. 휴식은 회사 에너지 5로 기본 체력 20을 즉시 회복한다.

## 핵심

- 자유 행동형 Office Hub
- 인기·유머·카리스마·체력을 가진 외계인 직원
- 기획, 촬영, 편집·홍보·업로드와 결과 분석
- 날짜, 회사 에너지와 선택형 오늘 할 일
- 직원·관계·시설·팬과 회사 성장
- 후반 특별 라이브와 인간·외계 합동 페스티벌

## 기술

- TypeScript + React + Phaser + Vite
- Zustand
- JSON + Zod
- IndexedDB + localStorage
- Vitest + Playwright
- 데스크톱 웹 + 모바일 가로 웹

## 문서 시작점

1. `ALIENS_ON_AIR_PROJECT_STRUCTURE.md`
2. `DESIGN_INDEX.md`
3. `GAME_CONCEPT.md`
4. `GAMEPLAY.md`
5. `SYSTEM_OVERVIEW.md`
6. `OFFICE_HUB_SYSTEM.md`
7. `STAFF_REST_SYSTEM.md`
8. `DAY_AND_ENERGY_SYSTEM.md`
9. 관련 세부 시스템
10. `ARCHITECTURE.md`
11. `CONTENT_SCHEMA.md`
12. `SAVE_FORMAT.md`
13. `TESTING.md`

## 기준 문서

[Notion Game Design Doc](https://app.notion.com/p/4ee636d869dc82b4966301846ed6e9de)를 게임 기획의 최종 기준으로 사용한다. Markdown은 구현을 위한 동기화 명세다.

Office Hub 구현 시 [`docs/design/SCREEN_SPEC.md`](docs/design/SCREEN_SPEC.md), [`docs/art/OFFICE_HUB_BACKGROUND_SPEC.md`](docs/art/OFFICE_HUB_BACKGROUND_SPEC.md), [`art-source/references/REFERENCES_GUIDE.md`](art-source/references/REFERENCES_GUIDE.md)를 함께 확인한다.

현재 Office Hub의 최종 하단 메뉴는 `기획 / 촬영 / 외계인 / 행동 / 상점`이다. 상점은 준비 중 안내만 제공한다. 개발 서버에서 `?debugZones=1`을 붙이거나 `F8`을 누르면 공간 클릭 범위와 우선순위를 확인할 수 있다.
