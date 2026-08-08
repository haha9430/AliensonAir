# Aliens on Air 디자인 문서 인덱스

## 목적

이 문서는 Codex와 개발자가 `Aliens on Air`의 기획 및 구현 기준을 읽는 순서와 Notion 원본의 대응 관계를 정의한다.

## 기준 우선순위

1. 최신 확정 결정: 웹 플랫폼, 모바일 가로 모드 전용, 지구 한정 배경, 튜토리얼 후보 3명 중 1명 선택
2. [최상위 Notion GDD](https://app.notion.com/p/efc3dd2dc19d8323952e017ba6f186cc)
3. Notion의 Game Info 및 Core System 세부 문서
4. 저장소의 Markdown 구현 문서

세부 Notion 페이지에 오래된 전제가 남아 있으면 최신 확정 결정을 따른다. 현재 정리에서 다음 충돌을 해소했다.

- Steam 중심 표현 → 데스크톱·모바일 가로 웹으로 변경
- 지구 밖 활동 및 행성 탐험 → 지구의 도시·지역·외계인 커뮤니티로 제한
- 창립 멤버 3명 전원 지급 → 후보 3명 중 1명 선택
- 직원의 고정 역할 → 제거하고 능력치 투자 방향을 플레이어가 결정
- 튜토리얼 공연 → 인터넷 영상 자동 촬영, 라이브·방송만 선택 이벤트 사용

## Codex 필수 열람 순서

1. `ALIENS_ON_AIR_PROJECT_STRUCTURE.md`
2. `docs/DESIGN_INDEX.md`
3. `docs/design/GAME_CONCEPT.md`
4. `docs/design/GAMEPLAY.md`
5. `docs/systems/SYSTEM_OVERVIEW.md`
6. 작업 대상에 해당하는 시스템 문서
7. `docs/ARCHITECTURE.md`
8. `docs/CONTENT_SCHEMA.md`
9. `docs/MOBILE_LANDSCAPE.md`
10. `docs/SAVE_FORMAT.md`
11. `docs/TESTING.md`
12. 그래픽 작업 시 `docs/ASSET_GUIDE.md`와 `art-source/references/REFERENCES_GUIDE.md`

## Game Info 대응표

| Notion 원본 | 로컬 문서 |
|---|---|
| [게임 컨셉](https://app.notion.com/p/93c3dd2dc19d83d289b081f11f73a81e) | `docs/design/GAME_CONCEPT.md` |
| [타겟 유저 & 장르](https://app.notion.com/p/67d3dd2dc19d8397a3280160b1785ece) | `docs/design/TARGET_AUDIENCE_AND_GENRE.md` |
| [USP](https://app.notion.com/p/4913dd2dc19d8347ba2b812bb6817cd2) | `docs/design/USP.md` |
| [Look & Feel](https://app.notion.com/p/cfa3dd2dc19d8350a1c98167800f395c) | `docs/design/LOOK_AND_FEEL.md` |

## Core System 대응표

| Notion 원본 | 로컬 문서 |
|---|---|
| [게임 플레이](https://app.notion.com/p/5343dd2dc19d82508c1701230a46d877) | `docs/design/GAMEPLAY.md`, `docs/GAME_FLOW.md` |
| [스토리](https://app.notion.com/p/8573dd2dc19d837080df01970f4845e8) | `docs/design/STORY.md` |
| [UI Flow](https://app.notion.com/p/c743dd2dc19d82d8bd1a0146fac00d05) | `docs/design/UI_FLOW.md` |
| [핵심 시스템 개요](https://app.notion.com/p/3b53dd2dc19d8020b8a7f9cdc7aa9355) | `docs/systems/SYSTEM_OVERVIEW.md` |
| [직원 능력치 및 성장](https://app.notion.com/p/3b53dd2dc19d815b8226e345ded769df) | `docs/systems/STAFF_GROWTH_SYSTEM.md` |
| [시즌 트렌드](https://app.notion.com/p/3b53dd2dc19d81ac826ee207b3ba1aa8) | `docs/systems/TREND_SYSTEM.md` |
| [공연 제작 및 평가](https://app.notion.com/p/3b53dd2dc19d81cdae6ecfbfcb8cc7e7) | `docs/systems/PERFORMANCE_SYSTEM.md` |
| [스카우트 및 고용](https://app.notion.com/p/3b53dd2dc19d81d3a9f8f1ccf01d5cc5) | `docs/systems/SCOUTING_SYSTEM.md` |
| [회사·시설 성장](https://app.notion.com/p/3b53dd2dc19d81c3838cead857e3e4e2) | `docs/systems/COMPANY_FACILITY_SYSTEM.md` |

## 문서 변경 규칙

- 게임 규칙 변경 시 Notion 원본과 대응 Markdown을 함께 갱신한다.
- 수치가 미확정이면 임시값임을 명시하고 코드 상수로 고정하지 않는다.
- 문서 간 충돌을 발견하면 임의 구현하지 말고 이 인덱스의 충돌 기록에 추가한다.
- Codex는 작업 완료 보고에 참고한 문서와 변경된 규칙을 명시한다.

