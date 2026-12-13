import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { classes, projects, contacts } from "../data/citadelData";
import { PixelButton as Button, PixelPanel as Panel } from "./Pixel";
import { Sprite } from "./Sprite";
import { wipe } from "./PixelTransition";
import { sound } from "../audio/retroSfx";
export function Stage({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section tabIndex={-1} id={"stage" + n}>
      <div className="heading">
        <Sprite sheet={3} index={[0, 5, 4, 3, 2, 1][n]} size={60} />
        <div>
          <div className="gold">STAGE 0{n}</div>
          <h2>{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}
export function Status() {
  const [job, choose] = useState(0),
    [node, select] = useState(0);
  const active = classes[job];
  return (
    <Stage n={1} title="Character status">
      <div className="classes">
        {classes.map((c, i) => (
          <Button
            key={c.title}
            aria-pressed={job === i}
            onClick={() => {
              choose(i);
              select(0);
            }}
          >
            {c.title}
          </Button>
        ))}
      </div>
      <Panel
        className="status"
        style={
          { "--tint": "var(--accent-" + active.color + ")" } as CSSProperties
        }
      >
        <div className="profile">
          <div className="hovering">
            <Sprite sheet={2} index={job} size={166} />
          </div>
          <h3>{active.title}</h3>
          <p>Focus · {active.focus}</p>
        </div>
        <div className="tree">
          <h3>Skill tree</h3>
          <div className="branches">
            {active.nodes.map(([name], i) => (
              <Button
                key={name}
                data-cursor="inspect"
                aria-pressed={node === i}
                onClick={() => select(i)}
              >
                {name}
              </Button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              role="status"
              key={active.nodes[node][0]}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
            >
              {active.nodes[node][1]}
            </motion.p>
          </AnimatePresence>
        </div>
      </Panel>
    </Stage>
  );
}
export function Quests() {
  const [filter, set] = useState("All"),
    [project, open] = useState<(typeof projects)[number]>();
  const dialog = useRef<HTMLDialogElement>(null),
    quiet = useReducedMotion();
  const [count, show] = useState(12);
  const results = projects.filter((p) => filter === "All" || filter === p.type);
  return (
    <Stage n={2} title="Guild quest board">
      <div className="row mb-7">
        {["All", "ML", "Backend", "Web"].map((f) => (
          <Button
            key={f}
            aria-pressed={filter === f}
            onClick={() => {
              set(f);
              show(12);
            }}
          >
            {f}
          </Button>
        ))}
      </div>
      <div className="quests">
        {results.slice(0, count).map((p) => (
          <button
            className="quest"
            key={p.repo}
            data-cursor="inspect"
            onClick={() =>
              wipe(() => {
                open(p);
                dialog.current?.showModal();
              })
            }
          >
            <span className={"rank " + p.rank}>{p.rank}-RANK</span>
            <span>
              <strong>{p.title}</strong>
              <span className="muted">{p.summary}</span>
            </span>
            <span className="kind">{p.type}</span>
            <span className="gold">▶</span>
          </button>
        ))}
        {!results.length && <p>No matching quests. Try another class.</p>}
      </div>
      {count < results.length && (
        <Button onClick={() => show(count + 12)}>More quests</Button>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="scroll-name"
        onClose={() => {
          open(undefined);
          sound("close");
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {project && (
          <motion.div
            initial={
              quiet
                ? false
                : { opacity: 0.5, transform: "translateY(16px) scale(.97)" }
            }
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            transition={{ type: "spring", stiffness: 490, damping: 32 }}
          >
            <Panel className="scroll">
              <div className="row justify-between">
                <span className="gold">Architecture Scroll</span>
                <Button autoFocus onClick={() => dialog.current?.close()}>
                  Close ×
                </Button>
              </div>
              <h3 id="scroll-name">{project.title}</h3>
              <p>{project.summary}</p>
              <ol className="flow">
                {project.flow.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ol>
              <p>{project.decision}</p>
              <p className="gold">{project.metric}</p>
              <div className="row">
                <a href={contacts.GitHub + "/" + project.repo}>GitHub ↗</a>
                {project.live ? (
                  <a href={project.live}>Live demo ↗</a>
                ) : (
                  <span className="muted">Live demo pending</span>
                )}
              </div>
            </Panel>
          </motion.div>
        )}
      </dialog>
    </Stage>
  );
}
