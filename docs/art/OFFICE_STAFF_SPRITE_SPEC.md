# Office Hub 직원·주인공 스프라이트 제작 규격

> Status: 런타임 계약 확정 / 128×128 셀 제작 초안 / 샘플 제작 후 세부 수치 확정
> Scene 기준: 1280×720

## 목적

Office Hub 직원은 초상화나 캐릭터 원화를 축소한 이미지가 아니라, 사무실 거리와 동작에 맞춘 별도 스프라이트로 제작한다. 현재 런타임은 Phaser 기본 도형 fallback 마커를 사용하며 승인 스프라이트가 준비되면 `StaffActor`의 표시 계층만 교체한다.

## 확정 가능한 런타임 계약

- 공통 바닥선은 발 아래 중앙이며 Phaser origin은 `(0.5, 1)`을 사용한다.
- 모든 프레임은 투명 배경 PNG 또는 투명 atlas texture를 사용한다.
- 같은 캐릭터의 모든 상태·방향은 동일한 셀 크기, 바닥선과 좌우 중심을 유지한다.
- 머리·촉수·팔 등 체형 차이는 셀 내부 위쪽·좌우 여백으로 처리하고 발 기준점을 바꾸지 않는다.
- 초상화와 Office 스프라이트는 별도 에셋이며 서로 대체하지 않는다.
- 그림자는 캐릭터 프레임에 굽지 않고 Phaser 오브젝트 또는 별도 공용 texture로 렌더링한다.
- 직원 ID와 에셋 키는 공식 로스터의 `character_01~07`을 동일하게 사용한다. 작업명은 provisional이며 파일 키에 포함하지 않는다.
- `art-source/characters/references/{character_id}.png`는 실루엣·색상 검수용 원화다. 원화를 런타임 스프라이트로 직접 축소하지 않는다.
- 인간 주인공 `character_main`은 직원이 아니며 `art-source/protagonist/office/`와 `public/assets/protagonist/office/`의 별도 namespace를 사용한다. 직원 로스터·능력치·고용 시스템에 연결하지 않는다.

### 파일명과 atlas 키

```text
public/assets/characters/office/{staff_id}/{staff_id}_office.png
public/assets/characters/office/{staff_id}/{staff_id}_office.json

public/assets/protagonist/office/character_main/character_main_office_atlas.png
public/assets/protagonist/office/character_main/character_main_office_atlas.json

{staff_id}_{state}_{direction}_{frame}
character_01_idle_front_01
character_01_walk_left_03
```

최종 승인 전 임시 이미지를 위 런타임 경로에 저장하지 않는다.

## 필수 상태 계약

| 상태 | 용도 |
|---|---|
| `idle` | 대기·호흡·주변 보기 |
| `walk` | 앵커 사이 이동 |
| `talk` | 회의·대화 |
| `work` | 기획·관리 작업 |
| `shoot` | 촬영 출연·장비 조작 |
| `rest` | 휴식 |

`tired`, `happy`, `upset`은 전용 상태 애니메이션 또는 얼굴·아이콘 오버레이 중 샘플 가독성이 좋은 방식을 선택한다. 상태 표현은 색상만으로 구분하지 않는다.

## 권장 초안

- 셀 크기는 128×128 runtime px을 제작 출발점으로 사용한다. 발의 마지막 불투명 픽셀은 셀 하단에 맞추고 origin `(0.5, 1)`을 유지한다.
- Office Hub의 기준 표시 높이는 80~96 Scene px을 우선 검토한다.
- 작은 체형과 큰 체형은 발 기준과 선택 hit area를 공유하되 시각 높이를 캐릭터별 메타데이터로 조정한다.
- 방향은 `front`, `back`, `left`, `right` 4방향을 권장한다. 좌우 대칭 가능한 디자인은 메타데이터로 반전 허용 여부를 기록한다.
- atlas는 캐릭터당 한 묶음을 우선하며, 상태가 적은 프로토타입만 개별 파일을 허용한다.
- 프레임 수는 `idle` 4, `walk` 6, `talk` 4, `work` 6, `shoot` 6, `rest` 4를 제작 출발점으로 삼는다. FPS와 반복 규칙은 [에셋 제작 규격](ASSET_PRODUCTION_SPEC.md)을 따른다.
- 선택·hover·피로·작업 표시는 스프라이트 바깥의 공용 outline과 상태 라벨로 유지한다.

## 샘플 제작 후 확정할 TBD

- 128×128 셀의 최종 승인 여부와 캐릭터별 시각 높이 범위
- 상태별 정확한 프레임 수와 FPS
- 4방향 전부 제작할 캐릭터와 좌우 반전을 허용할 캐릭터
- 촉수·다관절·발광처럼 셀 밖 FX가 필요한 캐릭터의 atlas 분리 방식
- 모바일 800×360에서의 최소 실루엣과 이름 라벨 간격

## 검수 체크리스트

- [ ] 프레임 전환 중 발 바닥선과 중심이 흔들리지 않는다.
- [ ] 1280×720과 800×360에서 직원과 시설이 구분된다.
- [ ] 초상화나 원본 캐릭터 일러스트를 직접 축소하지 않았다.
- [ ] 런타임 파일은 `public/assets/characters/office/{character_id}/` 계약을 따른다.
- [ ] 투명 가장자리, 그림자와 FX가 교체 가능한 레이어로 분리됐다.
- [ ] `idle`, `walk`, `talk`, `work`, `shoot`, `rest` 키가 런타임 계약과 일치한다.
- [ ] 상태가 색상 외의 outline·아이콘·동작으로도 전달된다.
- [ ] `character_main`이 직원 atlas 경로와 직원 수용 한도에 연결되지 않는다.
