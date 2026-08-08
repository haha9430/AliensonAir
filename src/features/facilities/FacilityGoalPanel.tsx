import { facilityDefinitions } from "@/content";
import { useGameStore } from "@/store/gameStore";

const number = new Intl.NumberFormat("ko-KR");

export function FacilityGoalPanel() {
  const goal = useGameStore((state) => state.facilityGoal);
  const company = useGameStore((state) => state.company);
  const returnToOffice = useGameStore((state) => state.returnToOffice);
  const facility = facilityDefinitions.find((item) => item.id === goal?.facilityId);
  if (!goal || !facility) return null;
  return <section className="flow-panel facility-screen" data-testid="facility-goal-panel"><div className="facility-visual" aria-hidden="true"><span>ON AIR</span><i /><i /><i /></div><div><p className="panel-kicker">TUTORIAL 10 · NEXT GOAL</p><h1>{goal.title}</h1><p>{goal.description}</p><div className="goal-progress"><span>현재 자금 {number.format(company.money)} G</span><strong>필요 자금 {number.format(goal.requiredMoney)} G</strong><div><i style={{ width: `${Math.min(100, company.money / goal.requiredMoney * 100)}%` }} /></div></div><h2>해금 조건</h2><ul>{goal.unlockConditions.map((condition) => <li key={condition}>✓ {condition}</li>)}</ul><p className="fine-print">이번 수직 슬라이스에서는 목표 확인까지만 구현되며 실제 업그레이드는 다음 단계에서 진행합니다.</p><button className="primary-button" type="button" onClick={returnToOffice}>사무실로 돌아가기</button></div></section>;
}
