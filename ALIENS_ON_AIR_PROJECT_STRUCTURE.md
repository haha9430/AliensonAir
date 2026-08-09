# Aliens on Air 프로젝트 파일 구조

## 1. 문서 목적

이 문서는 `Aliens on Air`의 웹 게임 프로젝트를 처음 생성할 때 사용할 권장 파일 구조와 각 파일의 책임을 정의한다.

- 주 플랫폼: 데스크톱 웹 브라우저
- 추가 지원: 모바일 웹 브라우저 가로 모드 전용
- 기술 스택: TypeScript + React + Phaser + Vite
- 상태 관리: Zustand
- 콘텐츠 검증: JSON + Zod
- 로컬 저장: IndexedDB + localStorage
- 테스트: Vitest + Playwright

핵심 원칙은 **게임 규칙, 콘텐츠 데이터, React UI, Phaser 연출을 서로 분리하는 것**이다. 자금·직원·시즌·트렌드 등 실제 게임 상태는 하나의 공통 저장소에서 관리하며 React와 Phaser가 상태를 중복 보유하지 않는다.

## 2. 전체 권장 구조

```text
aliens-on-air/
├─ .github/
│  └─ workflows/
│     └─ ci.yml
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ ASSET_GUIDE.md
│  ├─ CONTENT_SCHEMA.md
│  ├─ GAME_FLOW.md
│  ├─ MOBILE_LANDSCAPE.md
│  ├─ SAVE_FORMAT.md
│  ├─ TESTING.md
│  └─ art/
│     ├─ ASSET_PRODUCTION_SPEC.md
│     ├─ ASSET_PRODUCTION_CHECKLIST.md
│     ├─ ASSET_MANIFEST.md
│     ├─ OFFICE_HUB_BACKGROUND_SPEC.md
│     └─ OFFICE_STAFF_SPRITE_SPEC.md
├─ public/
│  ├─ assets/
│  │  ├─ characters/
│  │  ├─ backgrounds/
│  │  ├─ facilities/
│  │  ├─ props/
│  │  ├─ ui/
│  │  ├─ effects/
│  │  ├─ audio/
│  │  └─ fonts/
│  ├─ icons/
│  ├─ favicon.ico
│  ├─ manifest.webmanifest
│  └─ robots.txt
├─ art-source/
│  ├─ start/
│  ├─ protagonist/
│  ├─ prologue/
│  ├─ characters/
│  ├─ backgrounds/
│  ├─ ui/
│  ├─ prompts/
│  └─ exports/
├─ scripts/
│  ├─ validate-content.ts
│  ├─ build-atlas.ts
│  └─ check-assets.ts
├─ src/
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ AppRouter.tsx
│  │  ├─ GameShell.tsx
│  │  └─ providers.tsx
│  ├─ components/
│  │  ├─ common/
│  │  ├─ feedback/
│  │  └─ layout/
│  ├─ content/
│  │  ├─ staff.json
│  │  ├─ trends.json
│  │  ├─ comedyActs.json
│  │  ├─ facilities.json
│  │  ├─ events.json
│  │  ├─ protagonist.json
│  │  └─ index.ts
│  ├─ domain/
│  │  ├─ models/
│  │  ├─ systems/
│  │  ├─ services/
│  │  └─ constants/
│  ├─ features/
│  │  ├─ dashboard/
│  │  ├─ scouting/
│  │  ├─ staff/
│  │  ├─ meetings/
│  │  ├─ trends/
│  │  ├─ scheduling/
│  │  ├─ performance/
│  │  ├─ settlement/
│  │  ├─ facilities/
│  │  ├─ story/
│  │  ├─ tutorial/
│  │  └─ settings/
│  ├─ game/
│  │  ├─ config/
│  │  ├─ bridge/
│  │  ├─ scenes/
│  │  ├─ entities/
│  │  ├─ animation/
│  │  └─ loaders/
│  ├─ schemas/
│  │  ├─ staffSchema.ts
│  │  ├─ trendSchema.ts
│  │  ├─ comedyActSchema.ts
│  │  ├─ facilitySchema.ts
│  │  ├─ eventSchema.ts
│  │  └─ saveSchema.ts
│  ├─ store/
│  │  ├─ gameStore.ts
│  │  ├─ selectors.ts
│  │  └─ slices/
│  ├─ persistence/
│  │  ├─ database.ts
│  │  ├─ saveRepository.ts
│  │  ├─ migrations.ts
│  │  └─ settingsStorage.ts
│  ├─ styles/
│  │  ├─ tokens.css
│  │  ├─ global.css
│  │  ├─ responsive.css
│  │  └─ orientation.css
│  ├─ types/
│  │  ├─ assets.d.ts
│  │  └─ global.d.ts
│  ├─ utils/
│  │  ├─ math.ts
│  │  ├─ random.ts
│  │  ├─ format.ts
│  │  └─ assertNever.ts
│  ├─ main.tsx
│  └─ vite-env.d.ts
├─ tests/
│  ├─ unit/
│  ├─ integration/
│  ├─ e2e/
│  ├─ fixtures/
│  └─ setup.ts
├─ .editorconfig
├─ .env.example
├─ .gitignore
├─ eslint.config.js
├─ index.html
├─ package.json
├─ playwright.config.ts
├─ README.md
├─ tsconfig.json
├─ tsconfig.app.json
├─ tsconfig.node.json
├─ vite.config.ts
└─ vitest.config.ts
```

## 3. 루트 파일

| 파일 | 역할 | MVP 필수 |
|---|---|:---:|
| `README.md` | 설치, 실행, 빌드, 테스트 방법과 프로젝트 개요 | O |
| `package.json` | 의존성 및 실행 스크립트 | O |
| `vite.config.ts` | Vite 빌드, 경로 별칭, 정적 파일 정책 | O |
| `tsconfig*.json` | 브라우저·도구별 TypeScript 설정 | O |
| `eslint.config.js` | 코드 품질 규칙 | O |
| `vitest.config.ts` | 단위·통합 테스트 환경 | O |
| `playwright.config.ts` | 데스크톱 및 모바일 가로 E2E 환경 | O |
| `.env.example` | 환경 변수 이름 예시. 비밀 값은 포함하지 않음 | O |
| `.editorconfig` | 팀 편집기 형식 통일 | 권장 |
| `manifest.webmanifest` | 모바일 홈 화면 설치와 웹 앱 메타데이터 | 권장 |
| `.github/workflows/ci.yml` | 검사, 테스트, 프로덕션 빌드 자동 실행 | 권장 |

권장 `package.json` 스크립트:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test",
    "validate:content": "tsx scripts/validate-content.ts",
    "check:assets": "tsx scripts/check-assets.ts"
  }
}
```

## 4. `src/app`: 애플리케이션 진입과 화면 골격

| 파일 | 책임 |
|---|---|
| `App.tsx` | 앱 최상위 컴포넌트 |
| `AppRouter.tsx` | 타이틀, 게임, 설정 등 최상위 화면 전환 |
| `GameShell.tsx` | React `OfficeHub` 관리 UI와 Phaser 사무실 캔버스를 조합하는 공통 레이아웃 |
| `providers.tsx` | 오류 처리, 테마 등 전역 Provider 구성 |

`GameShell`은 `OfficeHub`의 상태 바, 목표 패널, 시스템 메뉴, 중앙 `SystemPanel`과 회사 현황을 조합한다. 데스크톱과 모바일 가로 모드에서 서로 다른 패널 배치를 제공하며, 모바일 세로 모드에서는 게임을 렌더링하지 않고 가로 회전 안내만 표시한다. 시스템 패널을 닫으면 같은 허브 상태로 복귀한다.

## 5. `src/domain`: 화면과 독립적인 게임 규칙

이 폴더가 게임의 핵심이다. React, Phaser, 브라우저 API를 직접 참조하지 않는 순수 TypeScript 코드로 구성한다.

```text
domain/
├─ models/
│  ├─ Staff.ts
│  ├─ StaffStats.ts
│  ├─ Trend.ts
│  ├─ ComedyAct.ts
│  ├─ Performance.ts
│  ├─ Facility.ts
│  ├─ Audience.ts
│  ├─ Company.ts
│  ├─ Season.ts
│  └─ GameState.ts
├─ systems/
│  ├─ statGrowthSystem.ts
│  ├─ trendSystem.ts
│  ├─ meetingSystem.ts
│  ├─ performanceSystem.ts
│  ├─ audienceReactionSystem.ts
│  ├─ reputationSystem.ts
│  ├─ fatigueSystem.ts
│  ├─ facilitySystem.ts
│  └─ economySystem.ts
├─ services/
│  ├─ performanceSimulator.ts
│  ├─ eventResolver.ts
│  ├─ scoutingService.ts
│  └─ tutorialProgression.ts
└─ constants/
   ├─ balance.ts
   └─ gameRules.ts
```

중요한 규칙:

- 직원에게 고정 역할을 부여하지 않는다.
- 플레이어가 투자한 능력치와 현재 트렌드의 조합으로 공연 효과가 결정된다.
- 트렌드는 능력치의 값을 영구 변경하기보다 우선 보정치와 추가 효과를 제공한다.
- 공연 결과 계산은 Phaser 장면 없이도 실행할 수 있어야 한다.
- 무작위 결과는 테스트 가능한 시드 기반 난수를 사용한다.

## 6. `src/content`와 `src/schemas`: 기획 데이터

밸런스와 콘텐츠는 코드에 직접 작성하지 않고 JSON으로 관리한다. 모든 JSON은 앱 시작 또는 빌드 검사 과정에서 Zod 스키마로 검증한다.

| 데이터 | 주요 내용 |
|---|---|
| `staff.json` | 직원 ID, 이름, 종족, 초기 능력치, 특성, 대사, 에셋 키 |
| `trends.json` | 시즌 트렌드, 대상 능력치, 보정 방식, 추가 효과 |
| `comedyActs.json` | 코너 조건, 소요 시간, 출연 인원, 기본 성과 |
| `facilities.json` | 시설 가격, 단계, 효과, 해금 조건 |
| `events.json` | 스토리·직원·공연 이벤트의 조건과 선택 결과 |
| `prologueCutscene.json` | 16컷 프롤로그 순서, 대사, 등장 키와 fallback 연출 |
| `protagonist.json` | 직원과 분리된 인간 주인공 프레젠테이션 메타데이터 |
| `scoutContracts.json` | 초기 무료 계약과 일반 스카우트의 provisional 계약 비용·유형 |
| `staffActions.json` | 회사 에너지를 소비하는 즉시 직원 행동의 provisional 비용·기본 효과 |

모든 콘텐츠는 사람이 읽는 고정 ID를 사용한다.

```text
character_01
trend_physical_comedy_01
act_internet_video_01
facility_meeting_room_01
event_prologue_resignation_01
```

화면에 표시하는 한국어 이름을 ID로 사용하지 않는다. 이름이 바뀌어도 세이브 데이터와 코드 참조가 깨지지 않아야 한다.

## 7. `src/store`: 단일 게임 상태

```text
store/
├─ gameStore.ts
├─ selectors.ts
└─ slices/
   ├─ companySlice.ts
   ├─ staffSlice.ts
   ├─ seasonSlice.ts
   ├─ performanceSlice.ts
   ├─ facilitySlice.ts
   ├─ storySlice.ts
   └─ uiSlice.ts
```

- `gameStore.ts`: 각 slice를 결합한 Zustand 저장소
- `selectors.ts`: 화면이 필요한 상태만 구독하도록 선택자 제공
- 게임 진행 상태와 일시적인 UI 상태를 구분
- 현재 선택 시스템, 열린 패널, 탭, 목표 패널과 모바일 메뉴는 UI 상태로 관리
- 날짜, 시즌, 자금, 직원, 트렌드, 편성, 팬·평판, 시설과 실제 해금 조건은 게임 진행 상태로 관리
- 메뉴·패널 탐색은 UI 상태만 바꾸고 스카우트·미팅·편성·촬영·시설·일정 확정만 게임 진행 상태를 변경
- Phaser는 Zustand 액션을 호출하고 결과만 시각화
- React 컴포넌트 안에 자금·성장·공연 계산 로직을 작성하지 않음

## 8. `src/features`: React 관리 화면

각 기능 폴더는 다음 형식을 공통으로 사용한다.

```text
features/staff/
├─ components/
│  ├─ StaffCard.tsx
│  ├─ StaffDetailPanel.tsx
│  └─ StatAllocation.tsx
├─ hooks/
│  └─ useStaffViewModel.ts
├─ staff.css
└─ index.ts
```

| 기능 | 화면 |
|---|---|
| `dashboard` | `OfficeHub`, 날짜·자금 상태 바, 목표 패널, 시스템 메뉴와 회사 현황 |
| `scouting` | 첫 업로드 후 일반 후보의 해금, 비교와 계약 |
| `staff` | 능력치, 상태, 특성, 관계, 성장 투자 |
| `meetings` | 개인 미팅과 선택 이벤트 |
| `trends` | 시즌 트렌드와 능력치 상호작용 설명 |
| `scheduling` | 공연 유형, 직원, 코너 순서 편성 |
| `performance` | 공연 진행 중 React 오버레이와 선택 이벤트 |
| `settlement` | 수익, 평판, 팬, 경험치, 피로도 정산 |
| `facilities` | 시설 구매, 업그레이드와 효과 확인 |
| `story` | 16컷 프롤로그, 대화, 완료·건너뛰기·다시 보기 처리 |
| `settings` | 음량, UI 배율, 접근성 및 저장 관리 |

## 9. `src/game`: Phaser 장면과 연출

```text
game/
├─ config/
│  ├─ phaserConfig.ts
│  └─ scaleConfig.ts
├─ bridge/
│  ├─ gameEvents.ts
│  ├─ ReactToPhaser.ts
│  └─ PhaserToReact.ts
├─ scenes/
│  ├─ BootScene.ts
│  ├─ PreloadScene.ts
│  ├─ OfficeScene.ts
│  ├─ InternetVideoScene.ts
│  ├─ LivePerformanceScene.ts
│  └─ BroadcastScene.ts
├─ entities/
│  ├─ StaffActor.ts
│  ├─ AudienceActor.ts
│  └─ StageProp.ts
├─ animation/
│  ├─ animationKeys.ts
│  └─ createAnimations.ts
└─ loaders/
   ├─ assetManifest.ts
   └─ loadSceneAssets.ts
```

장면별 책임:

- `BootScene`: 캔버스와 최소 설정 초기화
- `PreloadScene`: Office Hub와 공통 런타임 리소스 우선 로드
- `OfficeScene`: 직원 배치와 사무실 행동 연출
- `InternetVideoScene`: 일반 규칙을 사용하는 인터넷 영상 촬영
- `LivePerformanceScene`: 실시간 선택 이벤트가 있는 라이브 공연
- `BroadcastScene`: 방송형 공연과 특수 연출

React와 Phaser 사이에는 타입이 지정된 이벤트 브리지만 사용한다. Phaser 객체를 Zustand에 저장하거나 React 컴포넌트를 Phaser 장면에서 직접 조작하지 않는다.

## 10. 저장 구조

```text
persistence/
├─ database.ts
├─ saveRepository.ts
├─ migrations.ts
└─ settingsStorage.ts
```

- `database.ts`: IndexedDB 연결과 테이블 정의
- `saveRepository.ts`: 세이브 슬롯 생성, 읽기, 자동 저장, 삭제
- `migrations.ts`: 이전 세이브 버전을 현재 형식으로 변환
- `settingsStorage.ts`: 음량, 텍스트 속도, UI 배율 등 localStorage 설정

모든 세이브에는 다음 필드를 둔다.

```ts
interface SaveEnvelope {
  version: number;
  slotId: string;
  savedAt: string;
  playTimeSeconds: number;
  gameState: GameState;
}
```

## 11. 반응형 및 가로 모드 파일

| 파일 | 역할 |
|---|---|
| `tokens.css` | 색상, 간격, 글꼴, 터치 영역, 레이어 값 |
| `global.css` | 기본 리셋과 공통 스타일 |
| `responsive.css` | 데스크톱과 모바일 가로 레이아웃 전환 |
| `orientation.css` | 모바일 세로 모드에서 게임을 숨기고 회전 안내 표시 |

권장 기준:

- 데스크톱 디자인: 1920×1080
- 데스크톱 최소: 1280×720
- 모바일 웹 최소: 800×360, 가로 모드 전용
- 호버로만 접근 가능한 기능 금지
- 드래그 조작에는 탭 기반 대체 방식 제공
- 모바일 세로 모드에서는 게임 로직을 진행하지 않음

## 12. 그래픽 에셋 구조

### 런타임 에셋

```text
public/assets/
├─ characters/
│  ├─ portraits/
│  ├─ sprites/
│  └─ atlases/
├─ backgrounds/
│  ├─ office/
│  ├─ stages/
│  └─ story/
├─ facilities/
├─ props/
├─ ui/
│  ├─ icons/
│  ├─ panels/
│  ├─ buttons/
│  └─ cursors/
├─ effects/
├─ audio/
│  ├─ bgm/
│  ├─ sfx/
│  └─ voice/
└─ fonts/
```

### 이미지 생성 및 원본

`art-source`는 게임이 직접 불러오지 않는 작업 원본 폴더다.

```text
art-source/
├─ start/                       # 시작 화면 배경·로고·캐릭터 레이어 원본
├─ protagonist/                 # 직원과 분리된 인간 주인공 초상·Office 원본
├─ prologue/                    # 16컷 공통 세트·소품·컷신 캐릭터 원본
├─ characters/
│  ├─ references/
│  ├─ expressions/
│  └─ animation-frames/
├─ backgrounds/
├─ ui/
├─ prompts/
│  ├─ art-direction.md
│  ├─ character-template.md
│  ├─ background-template.md
│  └─ ui-asset-template.md
└─ exports/
```

- 이미지 생성 프롬프트와 기준 이미지를 함께 보관한다.
- 생성 원본은 실제 사용 크기보다 크게 제작한다.
- 투명 배경 캐릭터와 아이콘은 PNG로 내보낸다.
- 큰 배경은 품질 확인 후 WebP 사용을 고려한다.
- 이미지에 글자를 합성하지 않고 UI 텍스트는 React에서 표시한다.
- 원본 PSD, Aseprite 파일과 대용량 생성 원본은 필요하면 Git LFS 또는 별도 에셋 저장소로 관리한다.

권장 이름:

```text
character_01_portrait_neutral_v01.png
character_01_sprite_idle_01.png
bg_office_rental_day_v01.webp
ui_icon_reputation_v01.png
sfx_audience_laugh_small_01.ogg
```

## 13. 테스트 구조

```text
tests/
├─ unit/
│  ├─ statGrowthSystem.test.ts
│  ├─ trendSystem.test.ts
│  ├─ performanceSystem.test.ts
│  └─ economySystem.test.ts
├─ integration/
│  ├─ tutorialFlow.test.ts
│  ├─ saveLoad.test.ts
│  └─ contentValidation.test.ts
├─ e2e/
│  ├─ firstPlay.desktop.spec.ts
│  ├─ firstPlay.mobile-landscape.spec.ts
│  └─ portraitBlock.spec.ts
└─ fixtures/
   ├─ staff.ts
   ├─ trends.ts
   └─ gameState.ts
```

첫 번째 E2E 테스트는 프롤로그 컷신 1~6 이후 `OfficeHub`에서 다음 튜토리얼 흐름 전체를 검증한다. 각 단계는 목표와 메뉴 강조로 안내하며 플레이어가 패널을 직접 열고 닫는다.

1. 퇴사 및 외코클 설립
2. 후보 3명 중 직원 1명 선택
3. 직원 정보 확인
4. 개인 미팅
5. 첫 시즌 트렌드 확인
6. 첫 공연 편성
7. 인터넷 영상 자동 촬영
8. 결과 정산
9. 일반 스카우트 해금
10. 첫 시설 업그레이드 목표 표시

메뉴 열기, 탭 변경과 패널 닫기가 날짜·자원·튜토리얼 진행 상태를 변경하지 않는지도 함께 검증한다.

## 14. 문서 파일

| 문서 | 기록할 내용 |
|---|---|
| `ARCHITECTURE.md` | React, Phaser, Zustand, 도메인 로직의 연결 방식 |
| `ASSET_GUIDE.md` | 해상도, 파일 형식, 이름 규칙, 아트 스타일 |
| `art/ASSET_PRODUCTION_SPEC.md` | 시작 화면·16컷·주인공·창립 멤버의 제작 규격과 프롬프트 |
| `art/ASSET_PRODUCTION_CHECKLIST.md` | 제작, 승인, export와 런타임 연결 상태 |
| `art/ASSET_MANIFEST.md` | asset key, source/runtime 경로, 크기, 알파와 fallback |
| `CONTENT_SCHEMA.md` | JSON 필드, 고정 ID와 Zod 검증 규칙 |
| `GAME_FLOW.md` | 첫 플레이 및 일·주·시즌 루프 |
| `design/UI_FLOW.md` | `OfficeHub`와 시스템 패널 탐색 규칙 |
| `design/TUTORIAL_FLOW.md` | 컷신 이후 목표·강조·해금 기반 튜토리얼 |
| `design/SCREEN_SPEC.md` | 허브 영역, 메뉴 상태, 미팅과 반응형 화면 명세 |
| `system/SYSTEM_OVERVIEW.md` | 시스템 메뉴별 책임과 데이터 변경 경계 |
| `MOBILE_LANDSCAPE.md` | 가로 모드 레이아웃, 터치 입력, 성능 기준 |
| `SAVE_FORMAT.md` | 세이브 구조, 버전과 마이그레이션 정책 |
| `TESTING.md` | 테스트 범위, 실행법과 완료 조건 |

Notion GDD는 기획의 기준 문서로 유지하고, 저장소의 문서는 구현 과정에서 개발자가 즉시 확인해야 하는 기술 계약만 기록한다.

## 15. 개발 시작 시 먼저 만들 최소 파일

전체 구조를 한 번에 채우지 않고 다음 파일부터 만든다.

```text
src/
├─ app/
│  ├─ App.tsx
│  └─ GameShell.tsx
├─ content/
│  ├─ staff.json
│  ├─ trends.json
│  └─ protagonist.json
├─ domain/
│  ├─ models/GameState.ts
│  └─ systems/performanceSystem.ts
├─ game/
│  ├─ config/phaserConfig.ts
│  ├─ bridge/gameEvents.ts
│  └─ scenes/BootScene.ts
├─ schemas/
│  ├─ staffSchema.ts
│  └─ trendSchema.ts
├─ store/
│  └─ gameStore.ts
├─ styles/
│  ├─ global.css
│  └─ orientation.css
└─ main.tsx
```

이후 **모든 시스템을 한꺼번에 만드는 방식이 아니라 첫 플레이 콘텐츠 수직 슬라이스를 완성하는 방식**으로 기능과 파일을 추가한다. 여기서 수직 슬라이스는 선형 화면 전환을 뜻하지 않는다. `OfficeHub`를 기준으로 스카우트부터 정산과 시설 목표까지 한 번 플레이할 수 있는 얇은 프로토타입을 먼저 완성한다.

## 16. 첫 개발 순서

1. Vite React TypeScript 프로젝트와 품질 도구 구성
2. React `GameShell` 안에 Phaser 캔버스 연결
3. 데스크톱 및 모바일 가로 `OfficeHub` 화면 골격 구현
4. `GameState`와 Zustand 저장소 정의
5. 초기 직원 3명과 첫 트렌드 JSON 작성
6. Zod 콘텐츠 검증 스크립트 구현
7. 직원 메뉴의 스카우트 → 정보 메뉴의 직원 정보 → 직원 메뉴의 미팅 패널 구현
8. 트렌드 확인과 공연 편성 구현
9. 인터넷 영상 촬영 Phaser 장면 구현
10. 순수 TypeScript 공연 계산과 결과 정산 구현
11. IndexedDB 자동 저장 구현
12. 시설 목표와 일반 스카우트 해금 구현
13. 데스크톱·모바일 가로 E2E 테스트 작성
14. 실제 그래픽과 사운드를 임시 에셋에서 최종 에셋으로 교체
