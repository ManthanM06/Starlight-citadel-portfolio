import { useEffect, useState, useRef } from "react";
import { name } from "../data/citadelData";
import { Battle, attacks, type Action } from "../game/battle";
import { render } from "../game/art";
import { ready, stamp } from "../game/atlas";
import { sound } from "../audio/retroSfx";
import { PixelButton } from "./Pixel";
import { jump } from "./PixelTransition";
const keys: Record<string, Action> = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "jump",
  ArrowUp: "jump",
  Space: "jump",
  KeyS: "down",
  ArrowDown: "down",
  KeyJ: "slash",
  ShiftLeft: "dash",
  ShiftRight: "dash",
  KeyK: "dash",
  KeyL: "burst",
  KeyE: "burst",
};
export function HeroBossArena({ clear }: { clear: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null),
    game = useRef(new Battle()),
    paused = useRef(false),
    auto = useRef(false);
  const [stats, set] = useState({
    mode: "idle",
    hp: 100,
    boss: 1000,
    meter: 0,
    phase: 0,
    attack: -1,
  });
  function start(demo = false) {
    const b = (game.current = new Battle());
    b.cue = sound;
    b.mode = demo ? "demo" : "play";
    auto.current = demo;
    paused.current = false;
    ref.current?.focus({ preventScroll: true });
    ref.current?.closest("section")?.scrollIntoView();
  }
  function ensurePlaying() {
    // React's HUD can still be a frame behind a simultaneous second touch.
    if (game.current.mode !== "play") start();
    else if (paused.current) pause();
    return game.current;
  }
  function pause() {
    paused.current = !paused.current;
    game.current.releaseAll();
    if (!paused.current) ref.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    let dirty = true;
    let id = 0,
      time = 0,
      last = 0,
      acc = 0,
      visible = false,
      aspect = 1,
      alive = true,
      previous = "";
    function resize() {
      dirty = true;
      c.imageSmoothingEnabled = false;
      aspect = Math.min(
        3,
        (canvas.clientHeight * 640) / (canvas.clientWidth * 360),
      );
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    ready.then(() => {
      if (!alive) return;
      dirty = true;
      const bg = document.createElement("canvas");
      bg.width = 640;
      bg.height = 360;
      const ctx = bg.getContext("2d")!;
      ctx.imageSmoothingEnabled = false;
      if (!stamp(ctx, 5, 0, 0, 0, 640, 360)) {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = ["#161626", "#202036", "#2B2A46", "#4A496E"][i];
          ctx.fillRect(0, i * 90, 640, 90);
        }
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = "#202036";
          ctx.fillRect(i * 16, 228 - ((i * 31) % 88), 18, 140);
          ctx.fillStyle = "#F4C167";
          ctx.fillRect(i * 16 + 5, 234 - ((i * 31) % 88), 3, 5);
        }
        ctx.fillStyle = "#4A496E";
        ctx.fillRect(0, 280, 640, 80);
        canvas.parentElement!.querySelector<HTMLElement>(
          ".sky",
        )!.style.backgroundImage = "url(" + bg.toDataURL() + ")";
      }
    });
    function loop(now: number) {
      const b = game.current;
      acc += Math.min(100, now - last);
      last = now;
      while (acc >= 1000 / 60) {
        acc -= 1000 / 60;
        if (!paused.current) {
          time++;
          const before = b.mode;
          b.step();
          if (before === "play" && b.mode === "won") clear();
        }
      }
      const mode = paused.current ? "pause" : b.mode,
        attack = b.age < 90 ? b.attack : -1;
      const tag = [mode, b.hp, b.boss, b.meter, b.phase, attack].join("/");
      if (tag !== previous) {
        dirty = true;
        previous = tag;
        set({
          mode,
          hp: b.hp,
          boss: b.boss,
          meter: b.meter,
          phase: b.phase,
          attack,
        });
      }
      const quiet = media.matches;
      if (
        dirty ||
        (!paused.current && (!quiet || mode === "play" || mode === "demo"))
      ) {
        dirty = false;
        render(c, b, quiet ? 0 : time, aspect, quiet);
      }
      id = requestAnimationFrame(loop);
    }
    function sync() {
      cancelAnimationFrame(id);
      game.current.releaseAll();
      if (visible && !document.hidden) {
        last = performance.now();
        id = requestAnimationFrame(loop);
      }
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    function blur() {
      game.current.releaseAll();
      if (game.current.mode === "play") paused.current = true;
    }
    function release() {
      game.current.releaseKeyboard();
    }
    canvas.addEventListener("blur", release);
    window.addEventListener("blur", blur);
    function key(e: KeyboardEvent) {
      if (!visible || document.hidden || document.querySelector("dialog[open]"))
        return;
      const b = game.current,
        a = keys[e.code];
      if (e.type === "keyup") {
        b.release(e.code);
        return;
      }
      if (
        !["play", "demo"].includes(b.mode) ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey
      )
        return;
      if (e.code === "Escape" && !e.repeat) {
        pause();
        return;
      }
      if (!a || paused.current || auto.current || e.target !== canvas) return;
      e.preventDefault();
      if (!e.repeat) b.hold(e.code, a);
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    return () => {
      alive = false;
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("blur", release);
      window.removeEventListener("blur", blur);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
    };
  }, [clear]);
  const { mode, hp, boss, meter, phase, attack } = stats,
    playing = ["play", "demo", "pause"].includes(mode),
    done = mode === "won" || mode === "lost";
  return (
    <>
      <canvas
        ref={ref}
        tabIndex={0}
        className="fight"
        width={640}
        height={360}
        data-cursor="combat"
        aria-label="Rooftop duel. Play and approach the Leviathan, then hold J to slash. Escape pauses."
        onPointerDown={() => {
          ensurePlaying().tap("slash");
          ref.current?.focus({ preventScroll: true });
        }}
      />
      <div className="gauges">
        <div>
          <span>{name}</span>
          <div
            className="bar"
            role="meter"
            aria-label="Hero health"
            aria-valuenow={hp}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i style={{ transform: "scaleX(" + hp / 100 + ")" }} />
          </div>
          {playing && (
            <small>
              {meter === 5
                ? "Refactor Burst ready"
                : "◆".repeat(meter) + "◇".repeat(5 - meter)}
            </small>
          )}
        </div>
        <div>
          <span>Heisenbug Leviathan</span>
          <div
            className="bar"
            role="meter"
            aria-label="Boss health"
            aria-valuenow={boss}
            aria-valuemin={0}
            aria-valuemax={1000}
          >
            <i style={{ transform: "scaleX(" + boss / 1000 + ")" }} />
          </div>
          {playing && <small>Phase 0{phase + 1}</small>}
        </div>
      </div>
      {playing && (
        <div className="alert" role="status">
          {mode === "pause"
            ? "Paused"
            : attack >= 0
              ? attacks[attack]
              : mode === "demo"
                ? "Auto-demo"
                : game.current.tick < 95
                  ? "Move right to reach the boss"
                  : ""}
        </div>
      )}
      {done && (
        <div className="result" role="status">
          {mode === "lost"
            ? "Knocked out · Dash through danger"
            : auto.current
              ? "Demo clear!"
              : "Boss cleared! +500 XP"}
        </div>
      )}
      <div className="commands">
        <div className="row justify-center">
          <PixelButton
            className="primary"
            onClick={() => (playing ? pause() : start())}
          >
            {mode === "pause" ? "▶ Resume" : playing ? "Ⅱ Pause" : "▶ Play"}
          </PixelButton>
          <PixelButton onClick={() => start(true)}>▷ Auto-demo</PixelButton>
          <PixelButton onClick={() => start()}>↻ Rematch</PixelButton>
          <PixelButton onClick={() => jump(2)}>Skip to quests ↓</PixelButton>
        </div>
        <div className="keys">
          {[
            ["A D", "Move"],
            ["Space", "Jump"],
            ["J", "Slash"],
            ["K", "Dash"],
            ["L", "Burst · 5 hits"],
          ].map(([key, label]) => (
            <span key={key}>
              <kbd>{key}</kbd> {label}
            </span>
          ))}
        </div>
        <div
          className="touch"
          role="group"
          aria-label="Hold arrows to move and Slash to attack"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
        >
          {(
            ["left", "right", "jump", "slash", "dash", "burst"] as Action[]
          ).map((a, i) => (
            <button
              key={a}
              aria-label={a}
              onClick={(e) => {
                if (e.detail === 0) ensurePlaying().tap(a);
              }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                ensurePlaying().hold(e.pointerId, a);
              }}
              onPointerUp={(e) => game.current.release(e.pointerId)}
              onPointerCancel={(e) => game.current.release(e.pointerId, true)}
              onLostPointerCapture={(e) =>
                game.current.release(e.pointerId, true)
              }
            >
              {["◀", "▶", "↑", "Slash", "Dash", "Burst"][i]}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
