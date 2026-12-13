import { HeroBossArena } from "./components/HeroBossArena";
import { Dungeon, Dojo, Save } from "./components/World";
import { Status, Quests } from "./components/Quests";
import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef, useCallback } from "react";
import { MotionConfig, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./style.css";
import "./world.css";
import "./components/battle.css";
import "./components/quests.css";
import "./components/later.css";
import "./responsive.css";
import { name, intro } from "./data/citadelData";
import { PixelCursor } from "./components/PixelCursor";
import { PixelTransition, jump, theme } from "./components/PixelTransition";
import { toggle } from "./audio/retroSfx";
import { Sprite } from "./components/Sprite";
gsap.registerPlugin(ScrollTrigger, useGSAP);
const stages = ["Arena", "Status", "Quests", "Dungeon", "Dojo", "Save"];

function Fixtures() {
  const params = new URLSearchParams(location.search);
  if (!params.has("data")) return null;
  return (
    <div className="fixtures">
      {["demo", "worst", "empty", "one", "1000"].map((v) => (
        <a key={v} href={"?data=" + v + "#stage2"}>
          {v === "demo" ? "Demo data" : v === "worst" ? "Worst case" : v}
        </a>
      ))}
    </div>
  );
}
function App() {
  const [bossDefeated, defeat] = useState(() => {
    try {
      return localStorage.getItem("citadel.clear.v1") === "1";
    } catch {
      return false;
    }
  });
  const clear = useCallback(() => {
    defeat(true);
    try {
      localStorage.setItem("citadel.clear.v1", "1");
    } catch {
      /* Session-only reward when storage is blocked. */
    }
  }, []);
  const [active, setActive] = useState(0),
    [light, setLight] = useState(false),
    [sfx, setSfx] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("section"));
    function update() {
      setActive(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2 &&
          scrollY > 0
          ? sections.length - 1
          : Math.max(
              0,
              sections.filter(
                (s) => s.getBoundingClientRect().top < innerHeight * 0.42,
              ).length - 1,
            ),
      );
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion:no-preference)", () => {
        gsap
          .timeline({ defaults: { duration: 0.45, ease: "power3.out" } })
          .from(".title>*", { y: 12, opacity: 0, stagger: 0.065 });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#stage0",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
            defaults: { ease: "none" },
          })
          .to(".sky", { yPercent: 4 }, 0)
          .to(".stars", { yPercent: 28 }, 0);
        root.current?.querySelectorAll("h2").forEach((el) =>
          gsap.from(el, {
            x: -16,
            opacity: 0,
            duration: 0.35,
            scrollTrigger: {
              trigger: el,
              start: "clamp(top 94%)",
              once: true,
            },
          }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <MotionConfig reducedMotion="user">
      <a href="#stage2" className="skip">
        Skip to projects
      </a>
      <header>
        <div className="hud">
          <button className="party" onClick={() => jump(0)}>
            <Sprite sheet={2} index={0} size={50} />
            <span>
              {name}
              <small aria-label="3 hearts">
                <i />
                <i />
                <i />
              </small>
            </span>
          </button>
          {bossDefeated && (
            <strong className="xp">BOSS CLEARED // +500 XP</strong>
          )}
          <nav aria-label="Stages">
            {stages.map((s, i) => (
              <button
                key={s}
                onClick={() => jump(i)}
                aria-current={i === active ? "location" : undefined}
              >
                <small>0{i}</small>
                {s}
                {active === i && (
                  <motion.i
                    layoutId="stage"
                    transition={{ type: "spring", stiffness: 450, damping: 36 }}
                  />
                )}
              </button>
            ))}
          </nav>
          <div className="options">
            <button aria-pressed={sfx} onClick={() => setSfx(toggle())}>
              <b className="speaker" />
              SFX {sfx ? "ON" : "OFF"}
            </button>
            <button
              data-theme-button
              aria-pressed={light}
              onClick={() =>
                theme(() => {
                  document.documentElement.dataset.theme = light
                    ? "dark"
                    : "light";
                  setLight(!light);
                })
              }
            >
              <b className="moon" />
              {light ? "SHRINE" : "NIGHT"}
            </button>
          </div>
        </div>
      </header>
      <main ref={root}>
        <section id="stage0" tabIndex={-1}>
          <div className="scene">
            <div className="sky" />
            <div className="stars" />
            <div className="title">
              <div className="stage">STAGE 00</div>
              <h1>Starlight Citadel</h1>
              <p>
                Hi, I’m <strong>{name}</strong>. {intro}
              </p>
            </div>
            <HeroBossArena clear={clear} />
          </div>
        </section>
        <Status />
        <Quests />
        <Dungeon />
        <Dojo />
        <Save />
      </main>
      {import.meta.env.DEV && <Fixtures />}
      <PixelCursor />
      <PixelTransition />
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
