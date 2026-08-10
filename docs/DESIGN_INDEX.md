# Aliens on Air 디자인 문서 인덱스

## 목적

이 문서는 Codex와 개발자가 `Aliens on Air`의 기획 및 구현 기준을 읽는 순서와 Notion 원본의 대응 관계를 정의한다.

## 기준 우선순위

1. 최신 로컬 콘텐츠·타입·테스트: 13컷 프롤로그, 창립 멤버 3명 자동 합류, 인간 주인공 분리, Day 1 자유 운영
2. [최상위 Notion GDD](https://app.notion.com/p/efc3dd2dc19d8323952e017ba6f186cc)
3. Notion의 Game Info 및 Core System 세부 문서
4. 저장소의 Markdown 구현 문서

세부 Notion 페이지에 오래된 전제가 남아 있으면 최신 확정 결정을 따른다. 현재 정리에서 다음 충돌을 해소했다.

- Steam 중심 표현 → 데스크톱·모바일 가로 웹으로 변경
- 지구 밖 활동 및 행성 탐험 → 지구의 도시·지역·외계인 커뮤니티로 제한
- 후보 3명 중 1명 선택 → 창립 멤버 `01·04·05` 전원 자동 합류
- 직원의 고정 역할 → 제거하고 능력치 투자 방향을 플레이어가 결정
- 튜토리얼 공연 → 인터넷 영상 자동 촬영, 라이브·방송만 선택 이벤트 사용
- 선형 화면 전환 → 프롤로그 13컷 이후 `OfficeHub`에서 메뉴를 직접 선택
- 단계형 튜토리얼과 강제 잠금 → 폐기, 일반 도메인 조건과 UI 오류 피드백만 유지
- 메뉴·패널 탐색에 시간 소비 → 확정 행동에서만 날짜·자원·게임 데이터 변경

## Codex 필수 열람 순서

1. `ALIENS_ON_AIR_PROJECT_STRUCTURE.md`
2. `docs/DESIGN_INDEX.md`
3. `docs/design/GAME_CONCEPT.md`
4. `docs/design/GAMEPLAY.md`
5. `docs/design/UI_FLOW.md`
6. `docs/design/TUTORIAL_FLOW.md`
7. `docs/design/SCREEN_SPEC.md`
8. `docs/system/SYSTEM_OVERVIEW.md`
9. 작업 대상에 해당하는 `docs/system` 문서
10. `docs/ARCHITECTURE.md`
11. `docs/CONTENT_SCHEMA.md`
12. `docs/MOBILE_LANDSCAPE.md`
13. `docs/SAVE_FORMAT.md`
14. `docs/TESTING.md`
15. 그래픽 작업 시 `docs/ASSET_GUIDE.md`와 `art-source/references/REFERENCES_GUIDE.md`
16. 시작 화면·프롤로그·캐릭터 제작 시 `docs/art/ASSET_PRODUCTION_SPEC.md`, `ASSET_PRODUCTION_CHECKLIST.md`, `ASSET_MANIFEST.md`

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
| 로컬 튜토리얼 명세 | `docs/design/TUTORIAL_FLOW.md` |
| 로컬 화면 명세 | `docs/design/SCREEN_SPEC.md` |
| [핵심 시스템 개요](https://app.notion.com/p/3b53dd2dc19d8020b8a7f9cdc7aa9355) | `docs/system/SYSTEM_OVERVIEW.md` |
| [직원 능력치 및 성장](https://app.notion.com/p/3b53dd2dc19d815b8226e345ded769df) | `docs/system/STAFF_GROWTH_SYSTEM.md` |
| [시즌 트렌드](https://app.notion.com/p/3b53dd2dc19d81ac826ee207b3ba1aa8) | `docs/system/TREND_SYSTEM.md` |
| [공연 제작 및 평가](https://app.notion.com/p/3b53dd2dc19d81cdae6ecfbfcb8cc7e7) | `docs/system/PERFORMANCE_SYSTEM.md` |
| [스카우트 및 고용](https://app.notion.com/p/3b53dd2dc19d81d3a9f8f1ccf01d5cc5) | `docs/system/SCOUTING_SYSTEM.md` |
| 로컬 캐릭터 특성 계산 계약 | `docs/system/CHARACTER_TRAIT_SYSTEM.md` |
| [회사·시설 성장](https://app.notion.com/p/3b53dd2dc19d81c3838cead857e3e4e2) | `docs/system/COMPANY_FACILITY_SYSTEM.md` |

## 공식 캐릭터 문서

- [공식 캐릭터 로스터](design/characters/CHARACTER_ROSTER.md): `character_01~07`의 availability, provisional 상태와 공통 에셋 계약
- `docs/design/characters/character_01.md`부터 `character_07.md`: 캐릭터별 외형·성향·게임플레이 기준
- [Office 직원 스프라이트 규격](art/OFFICE_STAFF_SPRITE_SPEC.md): 원화와 런타임 스프라이트의 분리 및 제작 계약

## 그래픽 제작 패키지

- [에셋 제작 규격](art/ASSET_PRODUCTION_SPEC.md): 시작 화면 레이어, 16컷 프롤로그, 주인공·창립 멤버 초상화와 Office atlas의 공통 계약
- [에셋 제작 체크리스트](art/ASSET_PRODUCTION_CHECKLIST.md): 미착수부터 런타임 연결 완료까지 제작 상태 관리
- [에셋 제작 매니페스트](art/ASSET_MANIFEST.md): asset key, source/runtime 경로, 크기, 알파, fallback과 승인 상태
- [참조 이미지 가이드](../art-source/references/REFERENCES_GUIDE.md): 시작 화면·프롤로그·Office Hub·캐릭터 원화의 참고 범위와 금지 사항

## 허브 문서 관계

- [UI 흐름](design/UI_FLOW.md): 허브와 시스템 패널의 탐색 규칙
- [튜토리얼 흐름](design/TUTORIAL_FLOW.md): 컷신 이후 목표·강조·해금 순서
- [화면 명세](design/SCREEN_SPEC.md): 영역, 메뉴 상태, 개인 미팅과 반응형 배치
- [시스템 개요](system/SYSTEM_OVERVIEW.md): 메뉴별 책임과 확정 행동의 데이터 변경
- [직원 휴식 시스템](system/STAFF_REST_SYSTEM.md): 회사 에너지 비용, 체력 회복, 특성·저장·Office 연출 계약
- [아키텍처](ARCHITECTURE.md): UI 탐색 상태와 게임 진행 상태의 구현 경계

## 문서 변경 규칙

- 게임 규칙 변경 시 Notion 원본과 대응 Markdown을 함께 갱신한다.
- 수치가 미확정이면 임시값임을 명시하고 코드 상수로 고정하지 않는다.
- 문서 간 충돌을 발견하면 임의 구현하지 말고 이 인덱스의 충돌 기록에 추가한다.
- Codex는 작업 완료 보고에 참고한 문서와 변경된 규칙을 명시한다.
