import { fallback } from "../game/art";
import { useEffect, useRef } from "react";
import { ready, stamp } from "../game/atlas";
export function Sprite({
  sheet,
  index,
  size,
}: {
  sheet: number;
  index: number;
  size: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    ready.then(() => {
      if (!active) return;
      const c = ref.current!,
        ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, 64, 64);
      if (!stamp(ctx, sheet, index, 32, 32, 64)) {
        fallback(ctx, sheet, index);
      }
    });
    return () => {
      active = false;
    };
  }, [sheet, index]);
  return (
    <canvas
      aria-hidden
      ref={ref}
      width="64"
      height="64"
      style={{ width: size, height: size }}
    />
  );
}
