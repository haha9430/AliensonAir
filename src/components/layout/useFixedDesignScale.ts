import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export function useFixedDesignScale(designWidth: number, designHeight: number) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScale = () => {
      const nextScale = Math.min(
        viewport.clientWidth / designWidth,
        viewport.clientHeight / designHeight,
      );
      setScale((current) => Math.abs(current - nextScale) < 0.0001 ? current : nextScale);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [designHeight, designWidth]);

  const surfaceStyle: CSSProperties = {
    width: designWidth,
    height: designHeight,
    minWidth: designWidth,
    minHeight: designHeight,
    transform: `translate(-50%, -50%) scale(${scale})`,
  };

  return { viewportRef, surfaceStyle };
}
