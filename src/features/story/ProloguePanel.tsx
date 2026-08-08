import { useGameStore } from "@/store/gameStore";

export function ProloguePanel() {
  const completePrologue = useGameStore((state) => state.completePrologue);
  return (
    <section className="flow-panel prologue-panel" data-testid="prologue-panel">
      <div className="prologue-visual" aria-hidden="true"><span>퇴직금</span><strong>5,000 G</strong></div>
      <div className="flow-copy">
        <p className="panel-kicker">PROLOGUE · 지구, 어느 평범한 퇴근길</p>
        <h1>미뤄 둔 꿈이<br />다시 방송을 시작합니다.</h1>
        <p>외계인 고객을 담당하던 영업 사원은 사직서를 내고, 퇴직금과 코미디 노트를 들고 작은 사무실의 문을 엽니다.</p>
        <blockquote>“서로 다른 문화가 부딪히는 순간, 어쩌면 새로운 웃음이 시작될지도 몰라.”</blockquote>
        <button className="primary-button" type="button" onClick={completePrologue}>외코클 설립하기</button>
      </div>
    </section>
  );
}
