import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { prologueCutsceneDefinition } from "@/content";
import { loadCutsceneSettings, saveCutsceneSettings } from "@/persistence/settingsStorage";
import { useGameStore } from "@/store/gameStore";
import "./cutscene.css";

const TRANSITION_LOCK_MS = 260;

export function PrologueCutscene() {
  const prologue = useGameStore((state) => state.prologue);
  const advancePrologue = useGameStore((state) => state.advancePrologue);
  const skipPrologue = useGameStore((state) => state.skipPrologue);
  const initialSettings = useMemo(loadCutsceneSettings, []);
  const [textSpeed, setTextSpeed] = useState(initialSettings.textSpeed);
  const [autoAdvance, setAutoAdvance] = useState(initialSettings.autoAdvance);
  const [visibleLength, setVisibleLength] = useState(0);
  const [inputLocked, setInputLocked] = useState(false);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  const nodeIndex = prologueCutsceneDefinition.nodes.findIndex((node) => node.id === prologue.currentNodeId);
  const node = prologueCutsceneDefinition.nodes[nodeIndex];
  const shownNodes = nodeIndex >= 0 ? prologueCutsceneDefinition.nodes.slice(0, nodeIndex + 1) : [];

  useEffect(() => {
    if (!node) return;
    setVisibleLength(0);
    const timer = window.setInterval(() => {
      setVisibleLength((length) => {
        if (length >= node.text.length) {
          window.clearInterval(timer);
          return length;
        }
        return length + 1;
      });
    }, textSpeed);
    return () => window.clearInterval(timer);
  }, [node, textSpeed]);

  useEffect(() => {
    saveCutsceneSettings({ textSpeed, autoAdvance });
  }, [autoAdvance, textSpeed]);

  useEffect(
    () => () => {
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    },
    [],
  );

  const textComplete = Boolean(node && visibleLength >= node.text.length);

  const moveNext = useCallback(() => {
    if (!node || inputLocked || showSkipConfirm || showLog) return;
    if (!textComplete) {
      setVisibleLength(node.text.length);
      return;
    }

    setInputLocked(true);
    transitionTimerRef.current = window.setTimeout(() => {
      advancePrologue();
      setInputLocked(false);
    }, TRANSITION_LOCK_MS);
  }, [advancePrologue, inputLocked, node, showLog, showSkipConfirm, textComplete]);

  useEffect(() => {
    if (!autoAdvance || !textComplete || inputLocked || showLog || showSkipConfirm) return;
    const timer = window.setTimeout(moveNext, 2_200);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, inputLocked, moveNext, showLog, showSkipConfirm, textComplete]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target;
      if (target instanceof HTMLSelectElement || target instanceof HTMLInputElement) return;
      event.preventDefault();
      moveNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moveNext]);

  if (!node) return null;

  return (
    <main className={`cutscene cutscene--${node.transition} ${inputLocked ? "is-transitioning" : ""}`} data-testid="prologue-cutscene">
      <header className="cutscene-toolbar">
        <div className="cutscene-progress">
          <span>PROLOGUE</span>
          <strong>장면 {node.sceneNumber} / 6</strong>
          <small>{node.sceneTitle} · {nodeIndex + 1}/{prologueCutsceneDefinition.nodes.length}</small>
        </div>
        <div className="cutscene-controls">
          <label>
            <span>속도</span>
            <select aria-label="텍스트 속도" value={textSpeed} onChange={(event) => setTextSpeed(Number(event.target.value))}>
              <option value={45}>느리게</option>
              <option value={24}>보통</option>
              <option value={12}>빠르게</option>
            </select>
          </label>
          <label className="cutscene-auto">
            <input type="checkbox" checked={autoAdvance} onChange={(event) => setAutoAdvance(event.target.checked)} />
            자동 진행
          </label>
          <button type="button" onClick={() => setShowLog(true)}>대사 로그</button>
          <button type="button" onClick={() => setShowSkipConfirm(true)}>전체 건너뛰기</button>
        </div>
      </header>

      <section
        className="cutscene-stage"
        data-scene={node.sceneNumber}
        data-background={node.backgroundKey}
        onClick={moveNext}
        aria-label={`${node.sceneTitle} 컷신 장면`}
      >
        <div className="cutscene-set" aria-hidden="true">
          <div className="set-sky" />
          <div className="set-building set-building--left" />
          <div className="set-building set-building--right" />
          <div className="set-floor" />
          <span className="asset-key">{node.backgroundKey}</span>
        </div>

        <div className="cutscene-cast" aria-hidden="true">
          {node.characters.map((character) => (
            <div className={`cutscene-character cutscene-character--${character.position}`} key={`${character.id}-${character.poseKey}`}>
              <div className="character-silhouette"><i /><b /><span /></div>
              <small>{character.id} · {character.poseKey}</small>
            </div>
          ))}
        </div>

        <article className="cutscene-dialogue" data-testid={`cutscene-scene-${node.sceneNumber}`}>
          <div className="dialogue-meta">
            <strong>{node.speaker ?? "내레이션"}</strong>
            <span>{node.audioKey ?? "audio_pending"}</span>
          </div>
          <p>{node.text.slice(0, visibleLength)}<i className={textComplete ? "is-complete" : ""} aria-hidden="true" /></p>
          <button type="button" onClick={(event) => { event.stopPropagation(); moveNext(); }} disabled={inputLocked}>
            {textComplete ? (node.nextNodeId ? "다음" : "게임 시작") : "텍스트 모두 표시"}
          </button>
        </article>
      </section>

      {showLog && (
        <div className="cutscene-modal" role="dialog" aria-modal="true" aria-label="대사 로그">
          <section className="cutscene-log">
            <header><h2>대사 로그</h2><button type="button" onClick={() => setShowLog(false)}>닫기</button></header>
            <ol>{shownNodes.map((item) => <li key={item.id}><strong>장면 {item.sceneNumber} · {item.speaker ?? "내레이션"}</strong><p>{item.text}</p></li>)}</ol>
          </section>
        </div>
      )}

      {showSkipConfirm && (
        <div className="cutscene-modal" role="dialog" aria-modal="true" aria-labelledby="skip-title">
          <section className="cutscene-confirm">
            <h2 id="skip-title">프롤로그 1~6을 건너뛸까요?</h2>
            <p>외코클 설립과 기초 자금 지급만 완료하고, 실제 후보 선택 튜토리얼부터 시작합니다.</p>
            <div>
              <button type="button" onClick={() => setShowSkipConfirm(false)}>계속 보기</button>
              <button className="danger-button" type="button" onClick={skipPrologue}>건너뛰고 후보 선택</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
