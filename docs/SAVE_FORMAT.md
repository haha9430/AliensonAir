# 세이브 형식

## 목표

IndexedDB에 싱글 플레이 진행도를 안전하게 저장하고 게임 업데이트 후에도 이전 세이브를 불러올 수 있게 한다. 설정값은 localStorage에 별도로 저장한다.

## 세이브 봉투

```ts
interface SaveEnvelope {
  version: number;
  slotId: string;
  createdAt: string;
  savedAt: string;
  playTimeSeconds: number;
  buildVersion: string;
  checksum?: string;
  gameState: PersistedGameState;
}
```

`PersistedGameState`에는 게임 규칙상 필요한 값만 포함한다. React 컴포넌트 상태, Phaser 객체, 함수와 캐시는 포함하지 않는다.

## 저장 대상

- 날짜와 시즌
- 자금, 평판, 팬과 회사 레벨
- 직원 목록, 능력치, 경험치, 피로도, 관계
- 현재 트렌드와 공개된 트렌드 기록
- 시설과 업그레이드 단계
- 콘텐츠 해금 상태
- 프롤로그 완료·건너뛰기·다시 보기의 최소 스토리 상태
- 현재 편성과 마지막 공연 결과
- 난수 시드 또는 재현에 필요한 상태

## 저장하지 않는 대상

- 현재 선택된 시스템 메뉴
- 열린 모달과 선택 탭
- 열린 `SystemPanel`과 목표 패널의 접힘 상태
- 모바일 메뉴 표시 상태와 포커스 위치
- 애니메이션 진행 프레임
- Phaser Scene, Sprite, Texture 객체
- DOM 참조
- 계산 가능한 파생 값과 콘텐츠 정의 전체

## IndexedDB 구조

```text
database: aliens-on-air
stores:
  saves       key: slotId
  autosaves   key: autosaveId
  metadata    key: key
```

MVP에서는 수동 세이브 슬롯 3개와 자동 저장 1개를 권장한다.

## 자동 저장 시점

- 프롤로그 완료 또는 건너뛰기
- 미팅 결과 확정
- 공연 편성 확정
- 공연 정산 완료
- 직원 계약 성공
- 시설 구매 또는 업그레이드 완료
- 시즌 전환
- 설정 메뉴에서 타이틀로 이동

시스템 메뉴 선택, 탭 변경, 패널 열기·닫기와 목표 패널 접기는 자동 저장 원인이 아니다. 이러한 UI 탐색은 날짜, 자원 또는 게임 데이터를 변경하지 않는다.

선택 창이 열려 있거나 공연 연출 중간인 불안정 상태에서는 저장하지 않는다.

프롤로그는 현재 로컬 콘텐츠 기준 13컷이며 완료·건너뛰기·다시 보기 여부만 저장한다. 현재 컷, 타이핑 진행률, 자동 진행 타이머와 포커스는 저장하지 않는다. 완료한 세이브는 다시 프롤로그로 강제 이동하지 않고 `OfficeHub`로 복구한다.

## 저장 절차

1. Zustand 상태에서 저장 대상만 추출
2. `saveSchema`로 검증
3. 직렬화 가능한 값인지 확인
4. 임시 레코드에 기록
5. 성공 후 현재 슬롯 교체
6. 화면에 저장 성공 또는 실패 표시

## 버전과 마이그레이션

세이브 구조가 바뀔 때 `version`을 증가시킨다.

```ts
const migrations: Record<number, Migration> = {
  1: migrateV1ToV2,
  2: migrateV2ToV3
};
```

- 마이그레이션은 한 버전씩 순서대로 적용한다.
- 원본 세이브를 즉시 덮어쓰지 않는다.
- 마이그레이션 후 최신 스키마로 다시 검증한다.
- 제거된 콘텐츠 ID에는 대체 규칙을 둔다.
- 복구할 수 없으면 오류 원인과 세이브 내보내기를 제공한다.

현재 세이브 버전은 `6`이다. 누적 완료 업로드를 나타내는 `completedPerformanceCount`를 유지하면서 폐기된 단계형 튜토리얼 필드와 기능 해금 플래그를 제거한다. 프롤로그 상태는 `completed/skipped/replaying`으로 축소한다. 완료된 기존 세이브에는 누락된 창립 멤버 `character_01`, `character_04`, `character_05`를 한 번만 보정하며 기존 자원, 성장 직원, 계약, 공연 편성과 알 수 없는 직원 ID는 보존한다.

v3 세이브는 정산 완료 결과 또는 튜토리얼 9단계 이상이면 최소 1회, 아니면 0회로 복구한다. v1·v2는 기존 ID·능력치 변환을 거쳐 v4 계약으로 검증한 뒤 v5로 이동한다. 특성 정의, 계약 비용, 스카우트 해금·계약 가능·이미 고용 여부는 콘텐츠와 현재 자금·로스터·튜토리얼 상태에서 계산하므로 저장하지 않는다. 계약 성공은 기존 자금, `staffRosterIds`, `staffById`, `selectedStaffId`만 원자적으로 갱신한다. 튜토리얼 9단계 세이브에 `character_02`가 이미 고용되어 있으면 불러오기 시 계약 완료로 정규화해 10단계와 시설 해금을 복구한다. 현재 체력도 기존처럼 `maxStamina`와 피로에서 계산한다.

### 프로토타입 직원 호환 변환

프로토타입 ID는 신규 콘텐츠에 남기지 않고 마이그레이션에서만 다음처럼 변환한다.

```text
staff_glim_001 → character_01
staff_moru_001 → character_04
staff_podo_001 → character_05
```

이는 설정상 동일 인물이라는 뜻이 아니라 기존 진행을 살리기 위한 기술적 대응이다. 로스터, `staffById`, 선택 직원, 후보, 미팅 대상과 공연 편성 등 중첩 참조에도 같은 변환을 적용한다. 충돌 시 고용 상태를 유지하고 성장 경험치가 높은 상태를 우선하며 로스터 ID는 중복 제거한다. 알 수 없는 ID는 전체 세이브를 실패시키지 않고 보존한다.

구 능력치는 다음 결정론적 호환식으로 한 번만 변환한다.

```text
humor = physicalComedy
charisma = seriousness
popularity = round((seriousness + intelligence) / 2)
stamina.max = 100
stamina.current = clamp(100 - fatigue, 0, 100)
```

현재 체력은 저장된 `fatigue`와 `maxStamina`에서 계산하므로 두 값을 별도 저장해 불일치시키지 않는다.

## 세이브 v5 회사 에너지

휴식 행동의 영속성을 위해 `company.energy.current/max`를 추가했다. v1~v4는 v5로 이동할 때 `10/10`을 받으며 기존 자금, 직원, `fatigue`, 튜토리얼과 스카우트 상태를 유지한다. 휴식 가능 여부, 실제 회복량, Office 휴식 앵커와 연출 상태는 파생값이므로 저장하지 않는다.

## 설정 저장

localStorage에는 다음과 같은 가벼운 설정만 저장한다.

```ts
interface UserSettings {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  textSpeed: number;
  uiScale: number;
  reduceMotion: boolean;
  screenShake: boolean;
  crtIntensity: number;
  performanceTier: "low" | "normal" | "high";
}
```

## 오류 대응

- 저장 공간 부족: 원인 안내와 이전 슬롯 정리 유도
- 비공개 모드 또는 IndexedDB 차단: 현재 세션에서만 플레이 가능함을 안내
- 손상된 세이브: 자동 저장 또는 이전 백업 복구 제안
- 저장 중 탭 종료: 기존 정상 레코드는 유지

## 향후 확장

- JSON 세이브 내보내기와 불러오기
- 계정 기반 클라우드 저장
- 여러 기기 충돌 해결
- 세이브 미리보기 이미지

클라우드 저장이 추가되어도 로컬 세이브 형식은 네트워크 응답 형식과 분리한다.
