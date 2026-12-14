export const attacks = [
  "Deadlock Chains",
  "Race Condition Mirage",
  "Stack Overflow Cascade",
  "Memory Leak Miasma",
  "Vanishing Gradient Fog",
  "O(2^n) Exponential Nova",
];
export type Action =
  "left" | "right" | "jump" | "dash" | "slash" | "burst" | "down";
export type Cue =
  "crit" | "hurt" | "slash" | "dash" | "burst" | "jump" | "warning" | "save";
export const maxHp = 1000;
export class Battle {
  mode: "idle" | "play" | "demo" | "lost" | "won" = "idle";
  tick = 0;
  x = 153;
  y = 0;
  vy = 0;
  dir = 1;
  hp = 100;
  boss = maxHp;
  meter = 0;
  chain = 0;
  last = -99;
  freeze = 0;
  trauma = 0;
  immune = 0;
  dash = 0;
  cool = 0;
  slow = 0;
  state: "idle" | "run" | "jump" | "windup" | "hit" | "recover" | "dash" =
    "idle";
  swing = 0;
  special = false;
  target = 0;
  age = 0;
  attack = -1;
  sequence = 0;
  next = 95;
  pool = false;
  keys = new Set<Action>();
  // Pointer IDs and keyboard codes own their holds independently.
  private holds = new Map<number | string, Action>();
  hold(source: number | string, action: Action) {
    this.holds.set(source, action);
    this.press(action);
  }
  release(source: number | string, cancelled = false) {
    const action = this.holds.get(source);
    if (!action) return;
    this.holds.delete(source);
    for (const held of this.holds.values()) if (held === action) return;
    this.keys.delete(action);
    if (cancelled) this.buffer.delete(action);
  }
  releaseKeyboard() {
    for (const source of this.holds.keys())
      if (typeof source === "string") this.release(source, true);
  }
  releaseAll() {
    this.holds.clear();
    this.keys.clear();
    this.buffer.clear();
  }
  tap(action: Action) {
    // Preserve taps shorter than one simulation step without extending movement.
    const duration =
      action === "left" || action === "right" || action === "down" ? 1 : 10;
    this.buffer.set(action, this.tick + duration);
  }
  buffer = new Map<Action, number>();
  labels = Array.from({ length: 5 }, () => ({ life: 0, x: 0, y: 0, text: "" }));
  cue: (id: Cue) => void = () => {};
  get phase() {
    return this.boss > 650 ? 0 : this.boss > 320 ? 1 : 2;
  }
  press(a: Action) {
    this.keys.add(a);
    this.tap(a);
  }
  has(a: Action) {
    return this.keys.has(a) || (this.buffer.get(a) ?? -1) >= this.tick;
  }
  label(text: string, x: number, y: number) {
    const l = this.labels.find((l) => !l.life) || this.labels[0];
    Object.assign(l, { text, x, y, life: 48 });
  }
  get radius() {
    return (this.age - 54) * 4;
  }
  orb(i: number, axis: 0 | 1) {
    return (
      (axis ? 240 : 475) +
      Math.round(
        this.radius * Math.cos((i * Math.PI) / 8 - (axis * Math.PI) / 2),
      )
    );
  }
  pillars = [-92, 0, 92];
  danger() {
    const d = Math.abs(this.target - this.x),
      a = this.age;
    switch (this.attack) {
      case 0:
        return a >= 54 && a < 64 && d < 40 && this.y < 54;
      case 1:
        return (
          a >= 54 &&
          a < 68 &&
          Math.abs(this.x - (this.target + 65 - (a - 54) * 10)) < 25 &&
          this.y < 64
        );
      case 2:
        return this.pillars.some(
          (offset, i) =>
            a >= 54 + i * 9 &&
            a < 65 + i * 9 &&
            Math.abs(this.target + offset - this.x) < 26,
        );
      case 3:
        return this.pool && a >= 60 && d < 48 && this.y < 15;
      case 4:
        return a === 54 && this.y < 40;
      case 5:
        if (a >= 54)
          for (let i = 0; i < 16; i++)
            if (
              Math.hypot(
                this.orb(i, 0) - this.x,
                this.orb(i, 1) - (273 - this.y),
              ) < 26
            )
              return true;
    }
    return false;
  }
  finish(mode: "won" | "lost") {
    this.mode = mode;
    this.attack = -1;
    this.state = "idle";
    this.y = this.swing = this.trauma = this.freeze = this.immune = 0;
    for (const l of this.labels) l.life = 0;
    this.releaseAll();
  }
  step() {
    if (this.mode !== "play" && this.mode !== "demo") return;
    if (this.freeze) {
      this.freeze--;
      return;
    }
    this.tick++;
    this.trauma = Math.max(0, this.trauma - 0.063);
    for (const l of this.labels)
      if (l.life) {
        l.life--;
        l.y -= 0.5;
      }
    this.immune--;
    this.slow--;
    this.cool--;
    if (this.tick === this.next) {
      this.attack = this.phase * 2 + (this.sequence++ % 2);
      this.target = this.x;
      this.age = 0;
      this.pool = this.attack === 3;
      this.next += 166 - this.phase * 20;
      this.cue("warning");
    }
    if (this.attack >= 0 && ++this.age >= 116) this.attack = -1;
    if (this.mode === "demo") {
      this.keys.clear();
      if (this.x < 385) this.keys.add("right");
      else if (this.x > 421) this.keys.add("left");
      else this.keys.add(this.meter === 5 ? "burst" : "slash");
      if (this.age === 46 && this.attack >= 0)
        this.keys.add(this.attack === 2 ? "dash" : "jump");
    }
    const motion = Number(this.has("right")) - Number(this.has("left"));
    if (motion) this.dir = motion;
    if (this.has("jump") && !this.y) {
      this.vy = 8;
      this.cue("jump");
      this.buffer.delete("jump");
    }
    this.y = Math.max(0, this.y + this.vy);
    this.vy -= this.has("down") ? 1 : 0.42;
    if (!this.y) this.vy = 0;
    if (this.has("dash") && this.cool <= 0) {
      this.cool = 56;
      this.dash = 12;
      this.immune = 22;
      this.cue("dash");
      this.swing = 0;
    }
    this.x = Math.min(
      460,
      Math.max(
        40,
        this.x +
          (this.dash > 0 ? this.dir * 7 : motion * (this.slow > 0 ? 1.4 : 3.5)),
      ),
    );
    if (this.dash > 0) {
      this.dash--;
      this.state = "dash";
    } else {
      this.state = this.y ? "jump" : motion ? "run" : "idle";
      if (
        !this.swing &&
        (this.has("slash") || (this.has("burst") && this.meter === 5))
      ) {
        this.special = this.has("burst") && this.meter === 5;
        this.buffer.delete("slash");
        this.buffer.delete("burst");
        if (this.special) this.meter = 0;
        this.chain = this.tick - this.last < 53 ? (this.chain % 3) + 1 : 1;
        this.last = this.tick;
        this.swing = 1;
        this.dir = 1;
      }
      if (this.swing) {
        this.state =
          this.swing <= 8 ? "windup" : this.swing <= 11 ? "hit" : "recover";
        if (this.swing === 9) {
          this.cue(this.special ? "burst" : "slash");
          if (
            this.pool &&
            this.attack === 3 &&
            Math.abs(this.x - this.target) < 90
          ) {
            this.pool = false;
            this.label("GC COLLECTED!", this.x, 240);
          }
          if (this.special || this.x >= 364) {
            const damage = this.special ? 48 : this.chain === 3 ? 20 : 14;
            if (!this.special) this.meter = Math.min(5, this.meter + 1);
            const phase = this.phase;
            this.boss = Math.max(0, this.boss - damage);
            this.freeze = this.chain === 3 || this.special ? 4 : 3;
            this.trauma = this.special ? 1 : 0.65;
            this.label(
              this.special
                ? [
                    "DEADLOCK BROKEN!",
                    "GC COLLECTED!",
                    "PRUNED TO O(n log n)!",
                  ][phase]
                : "−" + damage,
              470,
              158,
            );
            if (this.special || this.chain === 3) this.cue("crit");
            if (phase !== this.phase) {
              this.attack = -1;
              this.sequence = 0;
              this.next = this.tick + 40;
            }
            if (!this.boss) {
              this.finish("won");
              this.cue("save");
              return;
            }
          }
        }
        if (++this.swing > 29) this.swing = 0;
      }
    }
    if (this.immune <= 0 && this.danger()) {
      this.hp = Math.max(0, this.hp - 17);
      this.immune = 52;
      this.trauma = 0.85;
      this.cue("hurt");
      if (this.attack === 4) this.slow = 100;
      this.label("−17", this.x, 202 - this.y);
      if (!this.hp) this.finish("lost");
    }
  }
}
