import { facilityDefinitions } from "@/content";
import { useGameStore } from "@/store/gameStore";
import { RUNTIME_ASSETS } from "@/content/runtimeAssets";

const number = new Intl.NumberFormat("ko-KR");

export function FacilityGoalPanel() {
  const goal = useGameStore((state) => state.facilityGoal);
  const company = useGameStore((state) => state.company);
  const completedPerformanceCount = useGameStore((state) => state.completedPerformanceCount);
  const returnToOffice = useGameStore((state) => state.returnToOffice);
  const upgrade = useGameStore((state) => state.upgradeFacilityGoal);
  const facility = facilityDefinitions.find((item) => item.id === goal?.facilityId);
  if (!goal || !facility) return null;
  const canUpgrade = !goal.completed && completedPerformanceCount > 0 && company.money >= goal.requiredMoney;
  const reason = goal.completed ? "업그레이드 완료" : completedPerformanceCount < 1 ? "첫 인터넷 영상 정산이 필요합니다." : company.money < goal.requiredMoney ? `${number.format(goal.requiredMoney - company.money)} G가 더 필요합니다.` : "자금이 즉시 차감되고 촬영 공간이 2단계가 됩니다.";
  return <section className="flow-panel facility-screen" data-testid="facility-goal-panel"><img className="facility-final-art" src={RUNTIME_ASSETS.ui.nav.actions} alt="행동 및 시설" /><div><p className="panel-kicker">FACILITY UPGRADE</p><h1>{goal.title}</h1><p>{goal.description}</p><div className="goal-progress"><span>현재 자금 {number.format(company.money)} G</span><strong>필요 자금 {number.format(goal.requiredMoney)} G</strong><div><i style={{ width: `${Math.min(100, company.money / goal.requiredMoney * 100)}%` }} /></div></div><h2>조건</h2><ul>{goal.unlockConditions.map((condition) => <li key={condition}>{condition}</li>)}</ul><p className="fine-print" role="status" aria-live="polite">{reason}</p><div className="facility-actions"><button className="primary-button" type="button" disabled={!canUpgrade} onClick={upgrade}>{goal.completed ? "업그레이드 완료" : "2단계 업그레이드"}</button><button type="button" onClick={returnToOffice}>사무실로 돌아가기</button></div></div></section>;
}
