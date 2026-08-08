import { useGameStore } from "@/store/gameStore";
import { selectStartNewGame } from "@/store/selectors";

export function TitleScreen() {
  const startNewGame = useGameStore(selectStartNewGame);

  return (
    <main className="title-screen" data-testid="title-screen">
      <div className="title-orbit title-orbit--large" aria-hidden="true" />
      <div className="title-orbit title-orbit--small" aria-hidden="true" />
      <section className="title-card">
        <p className="title-eyebrow">외계인 코미디 컴퍼니 경영 시뮬레이션</p>
        <h1>
          ALIENS <span>ON AIR</span>
        </h1>
        <p className="title-copy">
          낯선 재능을 발견하고, 이번 시즌의 웃음을 직접 설계하세요.
        </p>
        <button className="primary-button" type="button" onClick={startNewGame}>
          새 게임 시작
        </button>
        <p className="title-build">FIRST STAGE · DEVELOPMENT BUILD</p>
      </section>
    </main>
  );
}
