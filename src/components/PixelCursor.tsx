import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { reduced } from "./PixelTransition";
import { sound } from "../audio/retroSfx";
gsap.registerPlugin(useGSAP);
export function PixelCursor() {
  const cursor = useRef<HTMLDivElement>(null),
    fx = useRef<HTMLCanvasElement>(null);
  useGSAP(() => {
    const el = cursor.current!,
      c = fx.current!,
      ctx = c.getContext("2d")!;
    const media = gsap.matchMedia();
    media.add("(hover:hover) and (pointer:fine)", () => {
      const x = gsap.quickTo(el, "x", { duration: 0.055, ease: "power3.out" }),
        y = gsap.quickTo(el, "y", { duration: 0.055, ease: "power3.out" });
      function move(e: PointerEvent) {
        const target = e.target as Element;
        el.dataset.kind =
          target.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ||
          (target.closest("button,a") ? "pointer" : "default");
        el.style.opacity = "1";
        if (reduced()) {
          gsap.set(el, { x: e.clientX, y: e.clientY });
          return;
        }
        x(e.clientX);
        y(e.clientY);
      }
      function hide() {
        el.style.opacity = "0";
      }
      window.addEventListener("pointermove", move);
      document.addEventListener("pointerleave", hide);
      return () => {
        window.removeEventListener("pointermove", move);
        document.removeEventListener("pointerleave", hide);
      };
    });
    const pool = Array.from({ length: 12 }, () => ({ x: 0, y: 0, u: 0, v: 0 }));
    let raf = 0,
      start = 0,
      ox = 0,
      oy = 0;
    function burst(e: PointerEvent) {
      if ((e.target as Element).closest("button,a")) sound("menu");
      if (reduced()) return;
      cancelAnimationFrame(raf);
      c.width = Math.ceil(innerWidth / 2);
      c.height = Math.ceil(innerHeight / 2);
      ctx.imageSmoothingEnabled = false;
      ox = Math.round(e.clientX / 2);
      oy = Math.round(e.clientY / 2);
      pool.forEach((p, i) => {
        p.x = ox;
        p.y = oy;
        p.u = Math.cos(i * 2.4) * (8 + i);
        p.v = Math.sin(i * 2.4) * (8 + i);
      });
      start = performance.now();
      raf = requestAnimationFrame(draw);
    }
    function draw(t: number) {
      const a = (t - start) / 300,
        k = Math.floor(a * 10);
      ctx.clearRect(0, 0, c.width, c.height);
      if (a >= 1) return;
      pool.forEach((p, i) => {
        ctx.fillStyle = i % 2 ? "#F4C167" : "#F07C93";
        ctx.fillRect(
          Math.round(p.x + p.u * a),
          Math.round(p.y + p.v * a + 9 * a * a),
          a > 0.6 ? 1 : 2,
          2,
        );
      });
      ctx.fillStyle = "#F4ECD8";
      if (k < 5)
        for (let i = -8; i <= 8; i++)
          ctx.fillRect(
            ox + i + k - 2,
            oy - i + Math.round((i * i) / 15),
            2,
            1 + (k === 2 ? 2 : 0),
          );
      raf = requestAnimationFrame(draw);
    }
    window.addEventListener("pointerdown", burst);
    return () => {
      cancelAnimationFrame(raf);
      media.revert();
      window.removeEventListener("pointerdown", burst);
    };
  });
  return (
    <>
      <div aria-hidden id="cursor" ref={cursor}>
        <i />
      </div>
      <canvas aria-hidden id="fx" ref={fx} />
    </>
  );
}
