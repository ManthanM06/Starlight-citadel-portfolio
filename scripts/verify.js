import assert from "node:assert/strict";
import { Battle } from "../src/game/battle.ts";
for (const fps of [30, 60, 144]) {
  const b = new Battle(),
    seen = new Set();
  b.mode = "demo";
  let acc = 0,
    frames = 0;
  while (b.mode === "demo" && frames++ < fps * 45) {
    acc += 60;
    while (acc >= fps) {
      acc -= fps;
      b.step();
      if (b.attack >= 0) seen.add(b.attack);
    }
  }
  assert.equal(b.mode, "won");
  assert.equal(seen.size, 6);
  assert.ok(frames / fps >= 25 && frames / fps <= 40);
  console.log(fps, frames / fps, b.hp);
}
const b = new Battle();
b.mode = "play";
b.x = 400;
b.press("slash");
for (let i = 0; i < 8; i++) b.step();
assert.equal(b.boss, 1000);
b.step();
assert.equal(b.boss, 986);
for (let i = 0; i < 3; i++) b.step();
assert.equal(b.swing, 10);
while (b.meter < 5 && b.tick < 220) b.step();
assert.equal(b.meter, 5);
b.press("burst");
for (let i = 0; i < 35; i++) b.step();
assert.equal(b.meter, 0);
const idle = new Battle();
idle.mode = "play";
for (let i = 0; i < 1800; i++) idle.step();
assert.equal(idle.mode, "lost");
import { solve } from "../src/game/path.ts";
for (let seed = 1; seed <= 100; seed++) {
  const walls = new Set(
    Array.from({ length: 38 }, (_, i) => ((i * i + 13) * seed) % 126),
  );
  walls.delete(56);
  walls.delete(69);
  const solutions = [0, 1, 2].map((m) => solve(walls, m));
  for (const { order, path } of solutions) {
    assert.equal(order.length, new Set(order).size);
    assert.equal(path.length, solutions[0].path.length);
    assert.ok(path.every((v) => !walls.has(v)));
  }
}
