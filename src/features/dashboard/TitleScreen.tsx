import { useState, type CSSProperties } from "react";
import { useFixedDesignScale } from "@/components/layout/useFixedDesignScale";
import { RUNTIME_ASSETS } from "@/content/runtimeAssets";
import { useGameStore } from "@/store/gameStore";

export function TitleScreen() {
  const { viewportRef, surfaceStyle } = useFixedDesignScale(1600, 900);
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const startNewGame = useGameStore((state) => state.startNewGame);
  const continueGame = useGameStore((state) => state.continueGame);
  const replayPrologue = useGameStore((state) => state.replayPrologue);
  const saveStatus = useGameStore((state) => state.saveStatus);
  const hasSave = useGameStore((state) => state.prologue.completed && state.staffRosterIds.length > 0);
  const beginNewGame = () => {
    if (hasSave) setConfirmNewGame(true);
    else startNewGame();
  };

  return (
    <main className="fixed-design-viewport title-screen-viewport" data-testid="title-screen" ref={viewportRef}>
      <div className="fixed-design-surface title-screen" style={{ ...surfaceStyle, "--title-background": `url(${RUNTIME_ASSETS.titleBackground})` } as CSSProperties}>
        <section className="title-card" aria-label="Aliens on Air 시작 메뉴">
          <img className="title-logo" src={RUNTIME_ASSETS.ui.logo} alt="Aliens on Air" />
          <p className="title-eyebrow">외계인 코미디 컴퍼니 경영 시뮬레이션</p>
          <div className="title-actions">
            {hasSave && <button className="primary-button" type="button" onClick={continueGame}>이어하기</button>}
            <button className={hasSave ? "secondary-button" : "primary-button"} type="button" onClick={beginNewGame}>{hasSave ? "새 게임" : "새 게임 시작"}</button>
            {hasSave && <button className="title-text-button" type="button" onClick={replayPrologue}>현재 세이브로 프롤로그 다시 보기</button>}
          </div>
          <p className={`title-save-status is-${saveStatus}`} role="status" aria-live="polite">{saveStatus === "error" ? "저장소를 사용할 수 없습니다. 현재 세션은 계속 플레이할 수 있습니다." : hasSave ? "자동 저장 데이터 확인 완료" : "새로운 외코클을 시작하세요"}</p>
        </section>
        {confirmNewGame && <div className="title-dialog-backdrop"><section className="title-dialog" role="dialog" aria-modal="true" aria-labelledby="new-game-confirm-title"><h2 id="new-game-confirm-title">기존 자동 저장을 삭제할까요?</h2><p>새 게임을 시작하면 현재 회사 진행 데이터는 복구할 수 없습니다.</p><div><button type="button" onClick={() => setConfirmNewGame(false)}>취소</button><button className="danger-button" type="button" onClick={() => { setConfirmNewGame(false); startNewGame(); }}>삭제하고 새 게임</button></div></section></div>}
      </div>
    </main>
  );
}
