# 그래픽 에셋 제작 체크리스트

> 상태: `미착수` · `프롬프트 준비` · `초안 생성` · `수정 필요` · `승인` · `export 완료` · `런타임 연결 완료`
> 현재 단계: 프롬프트 준비. 실제 이미지 생성과 런타임 연결은 포함하지 않는다.

## 사용 규칙

- 각 항목은 `docs/art/ASSET_PRODUCTION_SPEC.md`의 asset key와 경로를 사용한다.
- 생성 원본은 `art-source`, 승인 전 출력은 `art-source/exports`, 승인본만 `public/assets`에 둔다.
- 상태를 바꿀 때 제작자, 날짜, 프롬프트 버전과 검수 메모를 함께 기록한다.
- 이미지에 UI 문구·대사·수치·컷 번호를 굽지 않는다.

## 1. 시작 화면 배경과 로고

| 상태 | 작업 | Asset key | 완료 조건 |
|---|---|---|---|
| 프롬프트 준비 | 배경 | `bg_start_main` | 네 인물·로고·하단 React UI 안전 영역 확보 |
| 프롬프트 준비 | 로고 | `logo_aliens_on_air` | 작은 크기 가독성, 투명 알파, 메뉴 문구 없음 |
| 프롬프트 준비 | 접지 그림자 | `fx_start_floor_shadow` | 캐릭터와 분리, 우하단 방향 일치 |
| 프롬프트 준비 | 네온 오버레이 | `fx_start_neon_overlay` | 모션 감소 시 제거해도 구도 유지 |
| 프롬프트 준비 | 시작·설정·크레딧 아이콘 | `ui_icon_start`, `ui_icon_settings`, `ui_icon_credits` | 44px 표시에서도 식별, 텍스트 없음 |

## 2. 시작 화면 주인공·창립 멤버

| 상태 | 작업 | Asset key | 완료 조건 |
|---|---|---|---|
| 프롬프트 준비 | 인간 주인공 | `character_main_start` | 붉은 넥타이·갈색 재킷·피곤한 표정 유지 |
| 프롬프트 준비 | 외계인 01 | `character_01_start` | 외눈·보라 실크햇·망토 유지 |
| 프롬프트 준비 | 외계인 04 | `character_04_start` | 청록 젤리·헤드폰·기포 유지 |
| 프롬프트 준비 | 외계인 05 | `character_05_start` | 초록 피부·두 촉각·보라 재킷 유지 |

- [ ] 네 캐릭터가 개별 RGBA 레이어로 존재한다.
- [ ] `character_06` 또는 임의 외계인이 포함되지 않는다.
- [ ] 화면 배치 슬롯이 캐릭터 파일명에 하드코딩되지 않는다.

## 3. 프롤로그 공통 배경과 소품

| 상태 | Set/Prop | 사용 컷 | 완료 조건 |
|---|---|---|---|
| 프롬프트 준비 | `set_prologue_earth` | 1 | 밝은 지구, 하단 UI 여백 |
| 프롬프트 준비 | `set_prologue_city_arrival` | 2 | 지구 야간 도시, 슬롯 교체 가능 |
| 프롬프트 준비 | `set_prologue_silent_home` | 3~6 | 회색 고향 도시의 변형 레이어 |
| 프롬프트 준비 | `set_prologue_archive` | 7 | 기록 화면과 방 분리 |
| 프롬프트 준비 | `set_prologue_retired_room` | 8~10, 12 | 방·문·조명·인물 분리 |
| 프롬프트 준비 | `set_prologue_small_stage` | 11, 15 | 실패·성공 조명 variant |
| 프롬프트 준비 | `set_prologue_foundation_office` | 13~14 | 단체·회의 배치 variant |
| 프롬프트 준비 | `set_prologue_title_venue` | 16 | 비어 있는 네온 간판 프레임 |
| 프롬프트 준비 | `prop_prologue_no_comedy_sign` | 4 | 텍스트 없는 픽토그램 |
| 프롬프트 준비 | `crowd_prologue_home_tired` | 5~6 | 반복 복제 없는 군중 variation |

## 4. 프롤로그 1~16컷

| 상태 | 컷 | Primary asset key | 검수 초점 |
|---|---:|---|---|
| 프롬프트 준비 | 1 | `bg_prologue_earth` | 이야기의 밝은 목표 |
| 프롬프트 준비 | 2 | `bg_prologue_city_arrival` | 공식 01·04·05, 슬롯 미확정 |
| 프롬프트 준비 | 3 | `bg_prologue_silent_home` | 저채도와 자세로 침묵 표현 |
| 프롬프트 준비 | 4 | `prop_prologue_no_comedy_sign` | 읽을 수 있는 문구 없음 |
| 프롬프트 준비 | 5 | `crowd_prologue_home_tired` | 개인 무기력 |
| 프롬프트 준비 | 6 | `bg_prologue_society_tired` | 사회 규모 확대 |
| 프롬프트 준비 | 7 | `bg_prologue_archive` | 과거 주인공 화면과 희망색 |
| 프롬프트 준비 | 8 | `bg_prologue_retired_room` | 현재 주인공의 피로 |
| 프롬프트 준비 | 9 | `bg_prologue_first_meeting` | 네 인물 사이 어색한 여백 |
| 프롬프트 준비 | 10 | `group_prologue_founder_request` | 간절함, 말풍선 없음 |
| 프롬프트 준비 | 11 | `bg_prologue_first_show` | 실패와 가능성 공존 |
| 프롬프트 준비 | 12 | `character_main_cutscene_determined` | 건조한 프로듀서 결심 |
| 프롬프트 준비 | 13 | `bg_prologue_founding` | 네 사람의 첫 팀 구도 |
| 프롬프트 준비 | 14 | `bg_prologue_planning` | 고정 역할처럼 보이지 않는 협업 |
| 프롬프트 준비 | 15 | `bg_prologue_on_stage` | 컷 11과 성장 대비 |
| 프롬프트 준비 | 16 | `bg_prologue_title` | 타이틀·시작 문구 없는 배경 |

- [ ] 모든 컷에서 하단 28% 대사 안전 영역을 지킨다.
- [ ] 컷 번호, `NEXT`, `CLICK TO START`와 대사가 이미지에 없다.
- [ ] 컷 2·3·7·9~11·13~15의 창립 멤버는 01·04·05다.
- [ ] `founder_left/center/right`와 캐릭터 ID 대응은 조립 데이터에서만 결정한다.

## 5. 주인공 초상화

| 상태 | ID | 표정 세트 |
|---|---|---|
| 프롬프트 준비 | `character_main` | `neutral`, `happy`, `tired`, `surprised`, `upset` |

- [ ] 직원 초상화 경로가 아닌 `public/assets/protagonist/portraits/`를 사용한다.
- [ ] 직원 능력치·고용 상태를 암시하는 배지나 UI가 없다.

## 6. 창립 멤버 초상화

| 상태 | ID | 표정 세트 |
|---|---|---|
| 프롬프트 준비 | `character_01` | `neutral`, `happy`, `tired`, `surprised`, `upset` |
| 프롬프트 준비 | `character_04` | `neutral`, `happy`, `tired`, `surprised`, `upset` |
| 프롬프트 준비 | `character_05` | `neutral`, `happy`, `tired`, `surprised`, `upset` |

- [ ] 20개 초상화의 눈높이·여백·광원이 일치한다.
- [ ] 실제 알파 채널이며 검정·흰 배경이 남지 않는다.

## 7. 주인공 Office 스프라이트

| 상태 | 작업 | 완료 조건 |
|---|---|---|
| 프롬프트 준비 | `character_main_office_atlas` | 6상태×4방향, origin `(0.5,1)`, 별도 protagonist 경로 |

- [ ] 직원용 atlas와 별도 로더 namespace로 연결 가능하다.
- [ ] `idle`, `walk`, `talk`, `work`, `shoot`, `rest` frame key가 존재한다.

## 8. 창립 멤버 Office 스프라이트

| 상태 | 작업 | 완료 조건 |
|---|---|---|
| 프롬프트 준비 | `character_01_office_atlas` | 외눈·모자·망토 프레임 일관 |
| 프롬프트 준비 | `character_04_office_atlas` | 젤리 부피·헤드폰·기포 일관 |
| 프롬프트 준비 | `character_05_office_atlas` | 촉각 길이·재킷·신발 일관 |

- [ ] 모든 프레임의 발 바닥선이 흔들리지 않는다.
- [ ] 그림자와 선택 효과가 atlas에 포함되지 않는다.

## 9. 런타임 export

- [ ] 승인된 파일만 `public/assets`에 복사한다.
- [ ] 배경은 PNG-24 RGB, 투명 레이어는 PNG-32 RGBA다.
- [ ] 파일명은 영문 소문자·숫자·밑줄만 사용한다.
- [ ] runtime asset key와 경로가 `ASSET_MANIFEST.md`에서 유일하다.
- [ ] nearest-neighbor 정수 배율 외의 리사이즈가 없다.
- [ ] source 파일과 runtime export의 해시·버전을 제작 기록에 남긴다.

## 10. 정적 파일 검증

- [ ] 파일 존재 여부와 크기를 확인한다.
- [ ] RGB/RGBA와 실제 알파 사용을 확인한다.
- [ ] 투명 가장자리 halo를 확인한다.
- [ ] 중복 asset key와 중복 runtime path가 없다.
- [ ] 참조 원본이 runtime 폴더에 복사되지 않았다.
- [ ] UI 문구·대사·수치·워터마크가 이미지에 없다.

## 11. 코드 연결 대기

| 상태 | 연결 작업 | 비고 |
|---|---|---|
| 미착수 | TypeScript runtime manifest 등록 | 실제 승인 파일 준비 후 진행 |
| 미착수 | 시작 화면 React/Phaser 조립 | 메뉴 텍스트는 React 유지 |
| 미착수 | 프롤로그 cut key 연결 | 현재 fallback key를 승인 key로 교체 |
| 미착수 | 초상화 fallback 교체 | 깨진 URL 없이 점진 적용 |
| 미착수 | `StaffActor` atlas 연결 | fallback 마커는 승인 전 유지 |
| 미착수 | `ProtagonistActor` atlas 연결 | 직원 actor와 분리 유지 |
| 미착수 | 화면 수동 검수 | 에셋 생성·연결 완료 후 사용자 수행 |
