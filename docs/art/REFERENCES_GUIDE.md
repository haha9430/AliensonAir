# Aliens on Air 참조 이미지 가이드

> Last Synced: 2026-08-09

## 1. 목적

이 문서는 `Aliens on Air`의 UI와 그래픽 에셋을 제작·수정할 때 사용하는 기준 이미지를 정의한다. 참조 이미지는 그대로 복제하는 원본이 아니라 화면 구성, 공간 관계, 정보 우선순위와 아트 일관성을 판단하는 근거다.

## 2. 필수 사용 규칙

1. 작업 대상과 연결된 참조 이미지와 기준 에셋을 이 문서에서 확인한다.
2. 파일을 실제로 열어 구도, 비율, 레이어와 상호작용 영역을 확인한다.
3. 유지할 요소와 데이터에 따라 바뀌는 요소를 구분한다.
4. UI 텍스트·수치·직원 상태는 이미지에 굽지 않고 React 또는 Phaser에서 렌더링한다.
5. 최종 결과를 기준 이미지와 비교해 레이아웃, 가독성과 분위기를 검수한다.

파일을 열 수 없으면 이미지를 보지 않은 채 대체 결과물을 만들지 않는다.

## 3. 활성 기준 이미지

| 참조 ID | 파일 경로 | 유형 | 적용 대상 | 우선순위 |
|---|---|---|---|---|
| `ref_gdd_officehub_ui_01` | `art-source/references/gdd_officehub_ui_reference_01.png` | GDD UI 구성 레퍼런스 | 메인 HUD, 패널, 하단 메뉴 | 필수 |
| `ref_gdd_prologue_01` | `art-source/references/gdd_prologue_reference_01.png` | GDD 컷신 구성 레퍼런스 | 프롤로그 16컷, 대사창과 감정 흐름 | 필수 |
| `ref_character_main_01` | `art-source/characters/references/character_main.png` | 주인공 기준 원화 | 컷신, 초상화, Office 스프라이트 | 필수 |
| `asset_officehub_background_01` | `art-source/backgrounds/officehub/officehub_background.png` | Office Hub 기준 배경 에셋 | 중앙 사무실 Scene, 기능 구역과 배치 앵커 | 필수 |

### 3.1 Office Hub 메인 UI 레퍼런스

#### 참고할 요소

- 상단 HUD / 좌측 오늘 할 일 / 중앙 사무실 / 우측 선택 외계인 / 하단 메뉴의 5영역 구조
- 중앙 사무실을 가장 큰 플레이 공간으로 유지하는 정보 계층
- 공간 오브젝트와 기능 진입점이 시각적으로 연결되는 방식
- 선택, 알림 배지, 자원 게이지와 행동 비용의 표현
- 따뜻한 레트로 SF 픽셀 아트와 어두운 외곽 프레임

#### 그대로 고정하지 않을 요소

- 표시된 DAY, 자금, 팬, 에너지와 능력치 수치
- `지피-7` 등 예시 이름과 임시 문구
- 목표 보상, 행동 비용과 버튼 문구
- 특정 시설 단계와 직원 배치
- 이미지 안에 그려진 한글 UI 텍스트

#### 적용 원칙

- React는 HUD, 패널, 버튼, 텍스트와 접근성 상태를 렌더링한다.
- Phaser는 중앙 사무실, 직원, 시설, 상호작용 표시와 애니메이션을 렌더링한다.
- 공간 오브젝트와 하단 메뉴는 같은 명령과 상태를 사용한다.
- 모바일 가로 화면에서는 좌우 패널을 드로어 또는 전체 화면 패널로 전환한다.
- 완성된 화면 이미지를 한 장으로 사용하지 않고 UI, 배경, 시설과 캐릭터를 분리한다.

### 3.2 Office Hub 기준 배경 에셋

`officehub_background.png`는 UI 레퍼런스가 아니라 Office Hub 중앙 Scene의 공간 구도와 기본 시설 배치를 정의하는 기준 배경이다. 세부 규칙은 `docs/art/OFFICE_HUB_BACKGROUND_SPEC.md`를 따른다.

#### 확인되는 공간 구역

| 화면 위치 | 공간 | 대표 기능 |
|---|---|---|
| 좌측 하단 | 기획 데스크 | 트렌드 조사, 기획안 관리 |
| 상단 중앙 | 회의 공간 | 개인·그룹 미팅, 관계 행동 |
| 우측 상단 | 촬영 스테이지 | 촬영, 재촬영, 장비 선택 |
| 하단 중앙 | 내 책상 | 회사 현황, 저장, 하루 종료 |
| 우측 하단 | 관리 데스크 | 직원, 계약, 일정, 시설 관리 |

#### 유지할 요소

- 탑다운과 정면을 섞은 3/4 시점, 16:9 중앙 구도
- 전면 중앙 입구와 좌우 측면 출입구가 만드는 이동 가능성
- 원형 회의 테이블, 파란 촬영 커튼과 카메라·마이크·조명의 구역 식별성
- 세 개의 데스크와 러그 색상으로 구분되는 하단 업무 구역
- 따뜻한 벽 조명, 우주가 보이는 원형 창과 어두운 외곽 프레임
- 캐릭터와 선택 표시가 올라갈 수 있는 충분한 바닥 여백

#### 별도 레이어로 분리할 요소

- 클릭 라벨, 선택 외곽선, 알림 아이콘과 직원 캐릭터
- 작업 중·잠금·업그레이드 상태의 시설 오버레이
- 모니터 화면, 촬영 조명, 문과 창의 간단한 애니메이션
- 직원 이동 및 행동 앵커와 충돌 영역

#### 변경 가능한 요소

- 시설 레벨에 따른 책상, 장비, 의자와 장식 교체
- 직원 수와 현재 행동에 따른 캐릭터 위치
- 시간대·이벤트에 따른 조명과 창밖 분위기
- 모바일 안전 영역 대응을 위한 카메라 크롭과 패널 오버레이

### 3.3 프롤로그 16컷 레퍼런스

`gdd_prologue_reference_01.png`는 프롤로그의 컷 순서, 화면 구도, 색상 대비와 대사창 배치를 정의한다. 상세 내용은 `docs/design/PROLOGUE.md`를 따른다.

#### 참고할 요소

- 밝은 지구 → 회색빛 고향 행성 → 따뜻한 팀 결성으로 이어지는 색상 흐름
- 외계인 3인방, 은퇴한 코미디언과 단체 장면의 실루엣 관계
- 컷 1~16의 사건 순서와 장면별 감정 전환
- 화면 하단 대사창과 인물·배경의 안전 영역
- 컷 16의 네온 타이틀과 시작 입력 계층

#### 그대로 고정하지 않을 요소

- 이미지에 포함된 컷 번호, `NEXT`, `CLICK TO START`와 대사 텍스트
- 임시 폰트, 대사창의 픽셀 단위 크기와 줄바꿈
- 창립 3인방의 화면상 배치와 공식 캐릭터 ID 대응
- 구현 해상도에 따른 여백과 카메라 크롭

#### 적용 원칙

- 한 장의 레퍼런스를 잘라 런타임 컷신으로 사용하지 않는다.
- 배경, 인물, 대사·입력 UI를 분리한다.
- 대사 속도, 자동 진행, 다시 보기와 건너뛰기를 지원한다.
- 정상 재생과 건너뛰기는 동일한 Day 1 초기 상태를 만든다.
- 컷 16 이후 `character_01`, `character_04`, `character_05`가 모두 합류한 Office Hub로 이동한다.

### 3.4 인간 주인공 기준 원화

`character_main.png`는 은퇴한 전설적 코미디언이자 Aliens on Air 대표 겸 프로듀서의 외형 기준이다. 상세 설정은 `docs/design/characters/character_main.md`를 따른다.

#### 유지할 요소

- 헝클어진 짙은 갈색 머리와 옅은 수염
- 피곤해 보이는 눈과 한쪽이 올라간 작은 미소
- 구겨진 아이보리 셔츠, 느슨한 붉은 넥타이와 갈색 재킷
- 청바지, 갈색 구두와 한 손을 주머니에 넣은 편안한 자세
- 붉은 넥타이를 중심으로 한 낮은 채도의 인간 캐릭터 팔레트

#### 적용 원칙

- 원화를 런타임에서 직접 축소하지 않는다.
- 컷신·초상화·Office 스프라이트를 용도별로 별도 제작한다.
- 직원 로스터 ID와 능력치·체력·계약 모델을 적용하지 않는다.
- 외계인과 동일한 픽셀 밀도·광원·외곽선 규칙을 사용한다.

## 4. 폐기된 참조

| 파일 | 상태 | 처리 규칙 |
|---|---|---|
| `gdd_meeting_ui_reference_01.png` 또는 `meeting_ui_reference_01.png` | 폐기 예정 | 신규 생성·수정·검수에서 사용하지 않고 문서·프롬프트·폴더에서 제거한다. |

직원 미팅과 상세 화면은 별도의 확정 레퍼런스가 생기기 전까지 `docs/design/SCREEN_SPEC.md`, 캐릭터 문서와 공통 아트 디렉션을 기준으로 설계한다.

## 5. 작업 요청 예시

```text
`docs/art/REFERENCES_GUIDE.md`와 `docs/art/OFFICE_HUB_BACKGROUND_SPEC.md`를 먼저 읽어줘.
`art-source/references/gdd_officehub_ui_reference_01.png`에서 HUD 정보 계층을,
`art-source/backgrounds/officehub/officehub_background.png`에서 공간 구도와 시설 위치를 확인해
Office Hub 화면을 구현해줘. UI 텍스트와 수치는 이미지에 포함하지 말아줘.
```

```text
`docs/design/PROLOGUE.md`, `docs/design/characters/character_main.md`와
`docs/art/REFERENCES_GUIDE.md`를 읽어줘.
`art-source/references/gdd_prologue_reference_01.png`에서 16컷 구성과 대사 안전 영역을,
`art-source/characters/references/character_main.png`에서 주인공 외형을 확인해 프롤로그를 구현해줘.
컷 번호, 대사와 입력 UI는 이미지에 굽지 말고 별도 렌더링해줘.
```

## 6. 파일 이름과 경로 규칙

- 레퍼런스: `art-source/references/{source}_{subject}_reference_{number}.png`
- 기준 배경 원본: `art-source/backgrounds/{scene}/{scene}_background.png`
- 런타임 배경: `public/assets/backgrounds/{scene}/{scene}_background.{png|webp}`
- 영문 소문자와 밑줄을 사용한다.
- 파일명을 변경하면 이 문서와 관련 프롬프트의 경로도 함께 수정한다.
- 동일 이미지를 여러 이름으로 복제하지 않는다.

```text
art-source/
├─ references/
│  ├─ gdd_officehub_ui_reference_01.png
│  └─ gdd_prologue_reference_01.png
├─ characters/
│  └─ references/
│     └─ character_main.png
└─ backgrounds/
   └─ officehub/
      └─ officehub_background.png
```

## 7. 참조와 결과물 구분

```text
art-source/references/                → 화면 기획·구성 참고 자료
art-source/characters/references/     → 캐릭터 원화·디자인 기준 자료
art-source/backgrounds/officehub/     → Office Hub 배경 작업 원본
art-source/exports/                   → 편집·검수 출력 후보
public/assets/backgrounds/officehub/  → 게임에서 불러오는 최종 승인 에셋
```
