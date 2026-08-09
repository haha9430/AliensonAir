import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { prologueCutsceneDefinition } from "@/content";
import { loadCutsceneSettings, saveCutsceneSettings } from "@/persistence/settingsStorage";
import { useGameStore } from "@/store/gameStore";
import "./cutscene.css";

const TRANSITION_LOCK_MS = 240;
const AUTO_ADVANCE_MS = 2_200;

export function PrologueCutscene() {
  const completePrologue = useGameStore((state) => state.completePrologue);
  const skipPrologue = useGameStore((state) => state.skipPrologue);
  const exitPrologueReplay = useGameStore((state) => state.exitPrologueReplay);
  const replaying = useGameStore((state) => state.prologue.replaying);
  const initialSettings = useMemo(loadCutsceneSettings, []);
  const [cutIndex, setCutIndex] = useState(0);
  const [textSpeed, setTextSpeed] = useState(initialSettings.textSpeed);
  const [autoAdvance, setAutoAdvance] = useState(initialSettings.autoAdvance);
  const [autoPaused, setAutoPaused] = useState(false);
  const [flashIntensity, setFlashIntensity] = useState(initialSettings.flashIntensity);
  const [crtIntensity, setCrtIntensity] = useState(initialSettings.crtIntensity);
  const [visibleLength, setVisibleLength] = useState(0);
  const [inputLocked, setInputLocked] = useState(false);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);
  const cut = prologueCutsceneDefinition.cuts[cutIndex];
  const isFinalCut = cut?.cutNumber === 16;
  const reducedMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    setVisibleLength(0);
    if (!cut) return;
    if (reducedMotion) {
      setVisibleLength(cut.text.length);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleLength((length) => {
        if (length >= cut.text.length) {
          window.clearInterval(timer);
          return length;
        }
        return length + 1;
      });
    }, textSpeed);
    return () => window.clearInterval(timer);
  }, [cut, reducedMotion, textSpeed]);

  useEffect(() => {
    saveCutsceneSettings({ textSpeed, autoAdvance, flashIntensity, crtIntensity });
  }, [autoAdvance, crtIntensity, flashIntensity, textSpeed]);

  useEffect(() => {
    const handleVisibility = () => setAutoPaused(document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => () => {
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
  }, []);

  const textComplete = Boolean(cut && visibleLength >= cut.text.length);
  const moveNext = useCallback(() => {
    if (!cut || inputLocked || showSkipConfirm || showLog) return;
    if (!textComplete) {
      setVisibleLength(cut.text.length);
      return;
    }
    if (isFinalCut) {
      completePrologue(false);
      return;
    }
    setInputLocked(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setCutIndex((index) => Math.min(index + 1, prologueCutsceneDefinition.cuts.length - 1));
      setInputLocked(false);
    }, reducedMotion ? 0 : TRANSITION_LOCK_MS);
  }, [completePrologue, cut, inputLocked, isFinalCut, reducedMotion, showLog, showSkipConfirm, textComplete]);

  useEffect(() => {
    if (!autoAdvance || autoPaused || isFinalCut || !textComplete || inputLocked || showLog || showSkipConfirm) return;
    const timer = window.setTimeout(moveNext, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, autoPaused, inputLocked, isFinalCut, moveNext, showLog, showSkipConfirm, textComplete]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      moveNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moveNext]);

  if (!cut) return null;
  const shownCuts = prologueCutsceneDefinition.cuts.slice(0, cutIndex + 1);

  return (
    <main
      className={`cutscene cutscene--${cut.transition} cutscene--${cut.mood} ${inputLocked ? "is-transitioning" : ""} crt-${crtIntensity} flash-${flashIntensity}`}
      data-testid="prologue-cutscene"
      data-cut={cut.cutNumber}
    >
      <header className="cutscene-toolbar">
        <div className="cutscene-progress"><span>PROLOGUE</span><strong>컷 {cut.cutNumber} / 16</strong><small>{replaying ? "다시 보기" : "Aliens on Air 창립 이야기"}</small></div>
        <div className="cutscene-controls">
          <label><span>속도</span><select aria-label="텍스트 속도" value={textSpeed} onChange={(event) => setTextSpeed(Number(event.target.value))}><option value={45}>느리게</option><option value={24}>보통</option><option value={12}>빠르게</option></select></label>
          <label className="cutscene-auto"><input type="checkbox" checked={autoAdvance} onChange={(event) => setAutoAdvance(event.target.checked)} />자동 진행</label>
          <button type="button" aria-pressed={autoPaused} onClick={() => setAutoPaused((paused) => !paused)}>{autoPaused ? "자동 재개" : "일시정지"}</button>
          <label><span>플래시</span><select aria-label="플래시 강도" value={flashIntensity} onChange={(event) => setFlashIntensity(event.target.value as typeof flashIntensity)}><option value="off">끔</option><option value="low">약</option><option value="full">강</option></select></label>
          <label><span>CRT</span><select aria-label="CRT 강도" value={crtIntensity} onChange={(event) => setCrtIntensity(event.target.value as typeof crtIntensity)}><option value="off">끔</option><option value="low">약</option><option value="full">강</option></select></label>
          <button type="button" onClick={() => setShowLog(true)}>대사 로그</button>
          <button type="button" onClick={() => setShowSkipConfirm(true)}>{replaying ? "다시 보기 종료" : "전체 건너뛰기"}</button>
        </div>
      </header>

      <section className="cutscene-stage" data-cut={cut.cutNumber} data-color={cut.colorKey} onPointerUp={moveNext} aria-label={`프롤로그 컷 ${cut.cutNumber}`}>
        <div className="cutscene-set" aria-hidden="true"><div className="set-sky" /><div className="set-building set-building--left" /><div className="set-building set-building--right" /><div className="set-floor" /><span className="asset-key">{cut.backgroundKey}</span></div>
        <div className="cutscene-cast" aria-hidden="true">
          {cut.characters.map((character, index) => (
            <div className={`cutscene-character cutscene-character--slot-${index + 1} ${character.startsWith("character_main") ? "is-protagonist" : ""}`} key={character}>
              <div className="character-silhouette"><i /><b /><span /></div><small>{character}</small>
            </div>
          ))}
        </div>
        <article className="cutscene-dialogue" data-testid={`prologue-cut-${cut.cutNumber}`}>
          <div className="dialogue-meta"><strong>{cut.speaker}</strong><span>{cut.mood} · {cut.colorKey}</span></div>
          <p>{cut.text.slice(0, visibleLength)}<i className={textComplete ? "is-complete" : ""} aria-hidden="true" /></p>
          <button type="button" onPointerUp={(event) => { event.stopPropagation(); moveNext(); }} disabled={inputLocked}>{textComplete ? (isFinalCut ? "CLICK TO START" : "다음") : "텍스트 모두 표시"}</button>
        </article>
      </section>

      {showLog && <div className="cutscene-modal" role="dialog" aria-modal="true" aria-label="대사 로그"><section className="cutscene-log"><header><h2>대사 로그</h2><button type="button" onClick={() => setShowLog(false)}>닫기</button></header><ol>{shownCuts.map((item) => <li key={item.id}><strong>컷 {item.cutNumber} · {item.speaker}</strong><p>{item.text}</p></li>)}</ol></section></div>}
      {showSkipConfirm && <div className="cutscene-modal" role="dialog" aria-modal="true" aria-labelledby="skip-title"><section className="cutscene-confirm"><h2 id="skip-title">{replaying ? "프롤로그 다시 보기를 종료할까요?" : "16컷 프롤로그를 건너뛸까요?"}</h2><p>{replaying ? "현재 세이브는 변경되지 않고 Office Hub로 돌아갑니다." : "정상 재생과 같은 창립 멤버·자원·Day 1 상태로 시작합니다."}</p><div><button type="button" onClick={() => setShowSkipConfirm(false)}>계속 보기</button><button className="danger-button" type="button" onClick={replaying ? exitPrologueReplay : skipPrologue}>{replaying ? "다시 보기 종료" : "건너뛰고 시작"}</button></div></section></div>}
    </main>
  );
}
