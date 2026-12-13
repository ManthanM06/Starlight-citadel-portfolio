import { flushSync } from "react-dom";
import { sound } from "../audio/retroSfx";
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
let frame = 0;
export function wipe(change: () => void) {
  const canvas = document.querySelector<HTMLCanvasElement>("#wipe")!;
  cancelAnimationFrame(frame);
  canvas.width = 36;
  canvas.height = Math.ceil((36 * innerHeight) / innerWidth);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  sound("open");
  if (reduced()) {
    change();
    return;
  }
  const start = performance.now();
  let changed = false;
  function draw(now: number) {
    const progress = (now - start) / 400;
    if (progress >= 0.5 && !changed) {
      changed = true;
      change();
    }
    ctx.clearRect(0, 0, 36, canvas.height);
    ctx.fillStyle = "#161626";
    for (let y = 0; y < canvas.height; y++)
      for (let x = 0; x < 36; x++) {
        const d = (x / 36 + y / canvas.height) * 0.38 + ((x + y) % 2) * 0.14;
        if (d < progress * 2 && d >= progress * 2 - 1) ctx.fillRect(x, y, 1, 1);
      }
    if (progress < 1) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}
export function jump(i: number) {
  const section = document.getElementById("stage" + i);
  if (section)
    wipe(() => {
      section.focus({ preventScroll: true });
      section.scrollIntoView();
      history.replaceState(null, "", "#stage" + i);
    });
}
export function theme(change: () => void) {
  if (reduced() || !document.startViewTransition) {
    change();
    return;
  }
  document.startViewTransition(() => flushSync(change));
}
export function PixelTransition() {
  return <canvas aria-hidden id="wipe" />;
}
