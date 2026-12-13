import { useEffect, useState, useMemo, useRef } from "react";
import {
  useReducedMotion,
  motion,
  AnimatePresence,
  useInView,
} from "motion/react";
import { Stage } from "./Quests";
import { PixelButton as Button, PixelPanel as Panel } from "./Pixel";
import { Sprite } from "./Sprite";
import { start, end, solve, names, costs } from "../game/path";
import {
  solved,
  difficulties,
  patterns,
  books,
  weeks,
  contacts,
  name,
} from "../data/citadelData";
import { sound } from "../audio/retroSfx";
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null),
    visible = useInView(ref, { once: true }),
    quiet = useReducedMotion();
  const [n, set] = useState(0);
  useEffect(() => {
    if (!visible || quiet) return;
    const t = performance.now();
    let id = 0;
    function update(now: number) {
      const p = Math.min(1, (now - t) / 900);
      set(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) id = requestAnimationFrame(update);
    }
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [visible, quiet, to]);
  return <span ref={ref}>{quiet ? to : n}</span>;
}
function Trial() {
  const [walls, change] = useState(
    new Set([19, 33, 47, 61, 75, 89, 39, 53, 67, 81, 95, 109]),
  );
  const [step, progress] = useState(0),
    [run, race] = useState(false),
    [view, watch] = useState(2);
  const drag = useRef<boolean | null>(null),
    quiet = useReducedMotion();
  const paths = useMemo(() => names.map((_, i) => solve(walls, i)), [walls]);
  const limit = Math.max(...paths.map((p) => p.order.length));
  useEffect(() => {
    if (!run) return;
    let id = 0;
    const begin = performance.now();
    function animate(t: number) {
      const n = quiet ? limit : Math.max(0, Math.floor((t - begin) / 35));
      progress(n);
      if (n < limit) id = requestAnimationFrame(animate);
      else {
        race(false);
        sound("save");
      }
    }
    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [run, limit, quiet]);
  function paint(i: number, add: boolean) {
    if (i === start || i === end || add === walls.has(i)) return;
    race(false);
    progress(0);
    change((old) => {
      const next = new Set(old);
      if (add) next.add(i);
      else next.delete(i);
      return next;
    });
  }
  const [cell, setCell] = useState(start);
  const current = paths[view],
    complete = step >= current.order.length;
  const visitedCells = new Set(current.order.slice(0, step));
  return (
    <Panel className="trial">
      <h3>Dungeon path trial</h3>
      <p>
        Draw walls between S and G. Each step costs one. Use arrow keys and
        Space or tap a tile.
      </p>
      <div
        className="gridmap"
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const cell = document.elementFromPoint(
            e.clientX,
            e.clientY,
          ) as HTMLElement | null;
          if (cell?.dataset.cell) paint(+cell.dataset.cell, drag.current);
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {Array.from({ length: 126 }, (_, i) => {
          const wall = walls.has(i),
            visited = visitedCells.has(i);
          return (
            <button
              key={i}
              data-cell={i}
              tabIndex={cell === i ? 0 : -1}
              onFocus={() => setCell(i)}
              onKeyDown={(e) => {
                const offset: Record<string, number> = {
                  ArrowUp: -14,
                  ArrowDown: 14,
                  ArrowLeft: -1,
                  ArrowRight: 1,
                };
                if (!offset[e.key]) return;
                e.preventDefault();
                const dest = i + offset[e.key];
                if (Math.abs((dest % 14) - (i % 14)) <= 1)
                  e.currentTarget.parentElement
                    ?.querySelector<HTMLButtonElement>(
                      '[data-cell="' + dest + '"]',
                    )
                    ?.focus();
              }}
              aria-label={
                i === start
                  ? "Start"
                  : i === end
                    ? "Goal"
                    : "Row " +
                      (1 + Math.floor(i / 14)) +
                      " column " +
                      (1 + (i % 14))
              }
              aria-pressed={wall}
              className={
                wall
                  ? "stone"
                  : complete && current.path.includes(i)
                    ? "route"
                    : visited
                      ? "seen"
                      : ""
              }
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = !wall;
                paint(i, !wall);
              }}
              onClick={(e) => {
                if (!e.detail) paint(i, !wall);
              }}
            >
              {i === start ? "S" : i === end ? "G" : ""}
              {paths.map(
                (p, k) =>
                  step > 0 &&
                  p.order[Math.min(step, p.order.length) - 1] === i && (
                    <i key={k} className={"dot d" + k} />
                  ),
              )}
            </button>
          );
        })}
      </div>
      <div className="row">
        <Button
          className="primary"
          onClick={() => {
            progress(0);
            race(true);
          }}
          disabled={run}
        >
          {run ? "Racing…" : "Race paths"}
        </Button>
        <Button
          onClick={() => {
            race(false);
            progress(0);
            change(new Set());
          }}
        >
          Clear walls
        </Button>
      </div>
      <div className="scores">
        {paths.map(({ order, path }, i) => (
          <button key={i} aria-pressed={view === i} onClick={() => watch(i)}>
            <b>{names[i]}</b>
            <span>{Math.min(step, order.length)} visited</span>
            <span>
              {step < order.length
                ? "Cost —"
                : path.length
                  ? "Cost " + (path.length - 1)
                  : "Blocked"}
            </span>
          </button>
        ))}
      </div>
      <code>
        {names[view]} · {costs[view]}
      </code>
    </Panel>
  );
}
export function Dungeon() {
  const [pattern, pick] = useState(0);
  return (
    <Stage n={3} title="Algorithm dungeon">
      <div className="split">
        <div className="bestiary">
          <h3>LeetCode bestiary</h3>
          <div className="display gold">
            <Count to={solved} />+
          </div>
          <h3>Problems solved</h3>
          <div className="crystals">
            {difficulties.map(([label, n]) => (
              <div key={label}>
                <span>♦</span>
                {label} <Count to={n} />
              </div>
            ))}
          </div>
          <small className="muted">Example difficulty split</small>
          <h3>Pattern weaknesses</h3>
          <div className="row">
            {patterns.map(([p], i) => (
              <Button
                key={p}
                aria-pressed={pattern === i}
                onClick={() => pick(i)}
              >
                {p}
              </Button>
            ))}
          </div>
          <p role="status">{patterns[pattern][1]}</p>
        </div>
        <Trial />
      </div>
    </Stage>
  );
}
function Shelf() {
  const [book, read] = useState(-1),
    [letters, type] = useState(0),
    quiet = useReducedMotion();
  const text = books[book]?.[1] || "";
  useEffect(() => {
    if (!text || quiet) return;
    const t = performance.now();
    let id = 0,
      last = 0;
    function tick(now: number) {
      const next = Math.floor((now - t) / 30);
      if (next > last) {
        type(next);
        if (next % 3 === 1) sound("tick");
        last = next;
      }
      if (next < text.length) id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [text, quiet]);
  return (
    <div>
      <div className="row">
        <Sprite sheet={4} index={2} size={64} />
        <h3>Grimoire library</h3>
      </div>
      <div className="shelf">
        {books.map(([title], i) => (
          <button
            key={title}
            aria-pressed={book === i}
            data-cursor="inspect"
            onClick={() => {
              if (book !== i) {
                type(0);
                read(i);
              }
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <Panel className="note">
        <Sprite sheet={2} index={book < 0 ? 0 : book % 4} size={62} />
        <div>
          <strong>{book < 0 ? "Pick a book" : books[book][0]}</strong>
          <p aria-label={text}>
            {book < 0
              ? "Open a spine to read an example note."
              : quiet
                ? text
                : text.slice(0, letters)}
          </p>
        </div>
      </Panel>
    </div>
  );
}
export function Dojo() {
  return (
    <Stage n={4} title="Library & training dojo">
      <div className="split">
        <Shelf />
        <div className="dojo">
          <div className="row">
            <Sprite sheet={4} index={1} size={66} />
            <h3>Training dojo</h3>
            <Sprite sheet={4} index={0} size={46} />
          </div>
          <p>
            I train the way I debug. Change one thing, log what happened, then
            come back for the next set.
          </p>
          <div className="gold">PROGRESSIVE OVERLOAD LOG</div>
          <div className="heat">
            {weeks.map((days, w) => (
              <div key={w}>
                {[...days].map((v, d) => (
                  <i
                    key={d}
                    title={
                      "Week " +
                      (w + 1) +
                      ", day " +
                      (d + 1) +
                      " · " +
                      ["Rest", "Light", "Steady", "Heavy"][+v]
                    }
                    data-value={v}
                  />
                ))}
              </div>
            ))}
          </div>
          <small className="muted">
            12 weeks · Example log · Pink for light sessions, gold for steady,
            red rim for heavy
          </small>
        </div>
      </div>
    </Stage>
  );
}
export function Save() {
  const [branch, choose] = useState(0),
    [toast, notify] = useState(""),
    quiet = useReducedMotion();
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(id);
  }, [toast]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(contacts.email);
      notify("Email copied");
      sound("save");
    } catch {
      notify("Copy manually — " + contacts.email);
    }
  }
  return (
    <Stage n={5} title="Save point">
      <div className="save">
        <button
          aria-expanded={branch !== 0}
          onClick={() => {
            choose(branch ? 0 : 1);
            sound("save");
          }}
        >
          <div className="hovering">
            <Sprite sheet={3} index={1} size={148} />
          </div>
          {branch ? "Close menu" : "Contact " + name}
        </button>
        <AnimatePresence>
          {branch > 0 && (
            <motion.div
              initial={
                quiet ? false : { opacity: 0, transform: "translateY(12px)" }
              }
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 440, damping: 32 }}
            >
              <Panel>
                <h3>Innkeeper</h3>
                {branch === 1 ? (
                  <>
                    <p>Leaving already? Take a link for the road.</p>
                    <div className="row justify-center">
                      <Button onClick={() => choose(2)}>Find {name}</Button>
                      <Button onClick={() => choose(3)}>Send a message</Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="row justify-center">
                      {branch === 2 ? (
                        (["GitHub", "LinkedIn", "LeetCode"] as const).map(
                          (k) =>
                            contacts[k] ? (
                              <a key={k} href={contacts[k]}>
                                {k} ↗
                              </a>
                            ) : (
                              <span key={k}>{k} · pending</span>
                            ),
                        )
                      ) : (
                        <>
                          <span>
                            {contacts.email}{" "}
                            {contacts.email.endsWith("@example.com")
                              ? "(example)"
                              : ""}
                          </span>
                          <Button onClick={copy}>Copy email</Button>
                        </>
                      )}
                      <Button onClick={() => choose(1)}>Back</Button>
                    </div>
                  </>
                )}
                <div role="status" className="gold">
                  {toast}
                </div>
              </Panel>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <footer>
        Starlight Citadel · {name} · React + TypeScript + Canvas 2D
      </footer>
    </Stage>
  );
}
