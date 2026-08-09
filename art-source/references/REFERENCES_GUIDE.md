# Aliens on Air 참조 이미지 가이드

> Last Synced: 2026-08-09

## 목적

참조 이미지는 최종 런타임 에셋이 아니라 화면 구성, 정보 우선순위와 아트 일관성을 판단하는 자료다. 작업 전 파일을 실제로 열어 확인하고, 이미지에 포함된 임시 텍스트·수치·캐릭터·밸런스는 복제하지 않는다.

## 활성 기준 이미지와 에셋

| ID | 파일 경로 | 역할 | 런타임 사용 |
|---|---|---|---|
| `ref_gdd_officehub_ui_01` | `art-source/references/gdd_officehub_ui_reference_01.png` | Office Hub HUD 배치와 정보 계층을 위한 기획 레퍼런스 | 사용하지 않음 |
| `asset_officehub_background_01` | `art-source/backgrounds/officehub/officehub_background.png` | UI와 캐릭터가 올라오기 전 중앙 Office Scene의 기준 배경 | 승인본을 `public/assets`에 복사해 사용 |
| `ref_gdd_prologue_01` | `art-source/references/gdd_prologue_reference_01.png` | 16컷 프롤로그의 분위기와 장면 구성 기준 | 사용하지 않음 |
| `ref_character_main_01` | `art-source/characters/references/character_main.png` | 인간 주인공 외형 기준 원화 | 사용하지 않음 |

### Office Hub UI 레퍼런스에서 참고할 요소

- 상단 HUD, 좌측 오늘 할 일, 중앙 사무실, 우측 선택 정보, 하단 빠른 메뉴의 정보 계층
- 중앙 사무실을 가장 넓게 확보하는 비율
- 공간 오브젝트와 기능 진입점의 시각적 연결
- 선택, 잠금, 알림과 행동 가능 상태의 구분
- 따뜻한 레트로 SF 픽셀 아트 분위기

다음 요소는 고정하지 않는다.

- 날짜, 자금, 팬, 에너지, 능력치와 행동 비용
- 임시 캐릭터명, 대사, 목표와 버튼 문구
- 시설의 최종 개수와 단계별 외형
- 이미지 안의 한글 UI 텍스트

레퍼런스 전체를 한 장의 최종 UI로 사용하거나 일부를 잘라 런타임 에셋으로 사용하지 않는다.

기존 미팅 UI 레퍼런스는 폐기되었으며 신규 UI, 프롬프트와 검수 기준으로 사용하지 않는다. 프롤로그와 인간 주인공 레퍼런스도 직접 크롭·축소하거나 런타임에서 로드하지 않는다. 승인 에셋 전에는 교체 가능한 asset key와 도형·텍스트 fallback을 사용한다.

### Office Hub 기준 배경

`officehub_background.png`는 중앙 사무실 Scene의 공간 구도와 기본 시설 배치를 정의한다. 배경 위에 UI 텍스트, 직원 이미지, 선택 라벨과 게임 수치를 합성하지 않는다. 상세 레이어, 구역과 검수 기준은 [`docs/art/OFFICE_HUB_BACKGROUND_SPEC.md`](../../docs/art/OFFICE_HUB_BACKGROUND_SPEC.md)를 따른다.

## 렌더링 책임

- Phaser: 기준 배경, 시설·직원·환경 연출, 히트 영역과 선택 효과
- React: HUD, 패널, 텍스트, 수치, 버튼과 접근성 안내
- Zustand: React와 Phaser가 공유하는 선택 시스템, 패널, 잠금과 게임 진행 상태

## 작업 절차

1. 이 문서와 관련 기준 문서를 읽는다.
2. 활성 레퍼런스와 기준 배경을 실제로 연다.
3. 유지할 정보 계층과 데이터에 따라 바뀌는 요소를 구분한다.
4. 원본과 런타임 승인 에셋을 별도 경로에 둔다.
5. 데스크톱 1280×720과 모바일 800×360 가로 화면에서 검수한다.

파일이 없거나 열리지 않으면 보지 않은 상태로 대체 이미지를 만들지 않는다.

## 파일과 경로 규칙

```text
art-source/references/gdd_officehub_ui_reference_01.png
art-source/references/gdd_prologue_reference_01.png
art-source/characters/references/character_main.png
art-source/backgrounds/officehub/officehub_background.png
public/assets/backgrounds/officehub/officehub_background.png
```

- 영문 소문자와 밑줄을 사용한다.
- 동일한 이미지를 여러 이름으로 복제하지 않는다.
- 파일명을 바꾸면 문서, manifest와 프롬프트 경로를 함께 갱신한다.
- `art-source`는 작업 원본과 참조 자료, `public/assets`는 게임에서 로드하는 승인 에셋만 보관한다.
