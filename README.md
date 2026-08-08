# Aliens on Air

외계인 직원의 재능을 육성하고 시대의 트렌드에 맞는 코미디 공연을 제작해 작은 회사 **외코클**을 성장시키는 싱글 플레이 경영 시뮬레이션 게임이다.

## 지원 환경

- 데스크톱 웹 브라우저: 기본 지원
- 모바일 웹 브라우저: 가로 모드 전용
- 모바일 세로 모드: 게임 대신 가로 회전 안내 표시

## 기술 스택

- TypeScript, React, Phaser, Vite
- Zustand
- JSON, Zod
- IndexedDB, localStorage
- Vitest, Playwright

## 시작하기

```bash
npm install
npm run dev
```

## 게임 저장 데이터 초기화

개발 서버를 실행한 뒤 브라우저에서 `http://localhost:5173/reset-game.html`을 열고
`저장 데이터 초기화` 버튼을 누른다. 현재 브라우저의 Aliens on Air 자동 저장만 삭제하며,
다른 출처의 브라우저 데이터에는 영향을 주지 않는다.

경로 안내는 다음 명령으로도 확인할 수 있다.

```bash
npm run reset:help
```

프로덕션 빌드와 검사:

```bash
npm run lint
npm run validate:content
npm run test:run
npm run build
npm run test:e2e
```

## 현재 구현 범위

첫 튜토리얼 수직 슬라이스는 다음 흐름을 제공한다.

```text
새 게임 → 프롤로그 → 후보 3명 중 1명 선택 → 직원 정보
→ 개인 미팅 → 시즌 트렌드 → 인터넷 영상 편성
→ Phaser 자동 촬영 → 정산 → 일반 스카우트 해금
→ 첫 시설 업그레이드 목표
```

- 몸개그·진지함·똑똑함 기반 성장과 컨디션 분리
- 초기 직원 3명, 트렌드 1개, 코너 3개와 시설 목표 콘텐츠 검증
- 같은 시드로 재현 가능한 공연 결과와 중복 적용 방지 정산
- IndexedDB 자동 저장 및 새로고침 복구
- 데스크톱과 800×360 모바일 가로 전체 흐름 E2E 검증

현재 코드는 위 콘텐츠 순서를 구현한 상태이며, 사무실 허브 중심 탐색은 다음 UI 구현 단계의 기준이다. 문서상 목표 구조에서는 프롤로그 컷신 1~6 이후 `OfficeHub`에 진입하고, 플레이어가 좌측 목표와 메뉴 강조를 따라 기획·촬영·직원·행동·정보 패널을 직접 연다. 메뉴와 패널 탐색만으로는 날짜나 자원이 변하지 않는다.

## 핵심 플레이 루프

```text
스카우트 → 직원 확인 → 육성·미팅 → 트렌드 확인
→ 공연 편성 → 공연 진행 → 정산 → 시설 확장 → 다음 시즌
```

## 구조 원칙

- `src/domain`: 화면과 무관한 게임 규칙
- `src/content`: 직원, 트렌드, 코너, 시설, 이벤트 데이터
- `src/features`: React 관리 화면
- `src/game`: Phaser 장면과 시각 연출
- `src/store`: React와 Phaser가 공유하는 단일 상태
- `src/persistence`: 저장과 버전 마이그레이션
- `public/assets`: 게임이 직접 불러오는 최종 에셋
- `art-source`: 이미지 생성 결과와 편집 원본

## 개발 기준 문서

- [아키텍처](docs/ARCHITECTURE.md)
- [게임 흐름](docs/GAME_FLOW.md)
- [UI 흐름](docs/design/UI_FLOW.md)
- [튜토리얼 흐름](docs/design/TUTORIAL_FLOW.md)
- [화면 명세](docs/design/SCREEN_SPEC.md)
- [시스템 개요](docs/system/SYSTEM_OVERVIEW.md)
- [콘텐츠 스키마](docs/CONTENT_SCHEMA.md)
- [에셋 가이드](docs/ASSET_GUIDE.md)
- [모바일 가로 모드](docs/MOBILE_LANDSCAPE.md)
- [세이브 형식](docs/SAVE_FORMAT.md)
- [테스트](docs/TESTING.md)

게임 기획과 밸런스 결정은 Notion GDD를 기준으로 하고, 저장소 문서는 구현 계약과 개발 절차를 기록한다.

## 라이선스

- 소스 코드: [MIT License](LICENSE)
- 스토리, 캐릭터, 기획 문서와 게임 에셋: [All Rights Reserved](CONTENT_LICENSE.md)
- AI 생성·AI 보조 에셋의 제작 기록: [에셋 출처 대장](docs/ASSET_PROVENANCE.md)

권리 확인이 끝나지 않은 참조 이미지는 공개 저장소의 Git 추적에서 제외한다.
