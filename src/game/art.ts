import { stamp } from "./atlas";
import type { Battle } from "./battle";
const pal = [
  "#0D0D18",
  "#202036",
  "#2B2A46",
  "#4A496E",
  "#F4ECD8",
  "#F07C93",
  "#6DC2E8",
  "#B597F6",
  "#6FD19D",
  "#F4C167",
  "#F26E7A",
  "#B2AECC",
];
const hair = [
  "     0 00    0  ",
  "  0 02022000020 ",
  "  2023333333320 ",
  " 02233323323220 ",
  "002222222222200 ",
  " 02212212212220 ",
  "021912491144120 ",
  " 0144404444040  ",
  "  094464449460  ",
  "   0994444990   ",
  "    05555550    ",
];
const coat = [
  "   0355555520   ",
  "  033223322230  ",
  " 03202249202330 ",
  " 03102239200120 ",
  " 09001111190990 ",
  " 00 02332220 00 ",
  "    03200220    ",
  "   0230  0120   ",
  "   010    010   ",
  "  0990    0990  ",
  "  0000    00000 ",
];
const mask = [
  " 9          9 ",
  " 79   00   97 ",
  "  7900330097  ",
  "  0232772320  ",
  "  0322332230  ",
  "   07622670   ",
  "   01277210   ",
  "    032230    ",
  "  3390770933  ",
  " 732374473237 ",
  "  0227667220  ",
  "   02377320   ",
  "    022220    ",
];
type C = CanvasRenderingContext2D;
function bitmap(c: C, rows: string[], x: number, y: number, s: number) {
  rows.forEach((line, j) => {
    for (let i = 0; i < line.length; i++)
      if (line[i] !== " ") {
        c.fillStyle = pal[+line[i]];
        c.fillRect(x + i * s, y + j * s, s, s);
      }
  });
}
export function fallback(c: C, sheet: number, index: number, t = 0) {
  if (sheet === 2) {
    bitmap(c, hair, 0, 2, 4);
    bitmap(c, coat, 0, 46, 4);
    c.fillStyle = pal[index + 5];
    c.fillRect(18, 48, 26, 6);
  } else if (sheet === 3 || sheet === 4) {
    c.fillStyle = pal[9];
    c.fillRect(6, 54, 52, 5);
    for (let i = 0; i < 23; i++) {
      const w = sheet === 3 && index === 1 ? Math.min(i, 23 - i) * 2 : 20;
      c.fillStyle = pal[6 + index];
      c.fillRect(32 - w, 7 + i * 2, w * 2, 2);
      c.fillStyle = pal[4];
      c.fillRect(32 - w, 7 + i * 2, 4, 2);
    }
  } else if (sheet === 0) {
    for (let i = 0; i < 36; i++) {
      c.fillStyle = pal[i < 31 ? 5 : 10];
      c.fillRect(-9 - i, -38 + Math.round(5 * Math.sin(t / 9 + i / 6)), 2, 6);
    }
    bitmap(c, hair, -24, -66, 3);
    bitmap(c, coat, -24, -33, 3);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = pal[6];
      c.fillRect(14 + i, -19 - i, 3, 3);
    }
  } else {
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 31; j++) {
        c.fillStyle = pal[j % 6 === 0 ? 8 : 3];
        c.fillRect(
          i * 10 + Math.round(7 * Math.sin(j / 6 + t / 11 + i)),
          j * 2,
          5,
          3,
        );
      }
    for (let i = 0; i < 190; i++) {
      c.fillStyle = pal[9];
      c.fillRect(
        Math.round(Math.cos(i / 30) * 60),
        Math.round(Math.sin(i / 30) * 17 + Math.cos(i / 30 + t / 50) * 24),
        3,
        3,
      );
    }
    bitmap(c, mask, -42, -66, 6);
    for (const d of [-1, 1])
      bitmap(
        c,
        [" 333 ", "37773", "72227", " 999 ", " 222 ", "07370", "07 70"],
        d * 50 - 15,
        Math.round(-32 + Math.sin(t / 12 + d) * 6),
        6,
      );
  }
}
export function render(
  c: C,
  b: Battle,
  t: number,
  aspect: number,
  reduce: boolean,
) {
  const x = Math.round(b.x),
    y = 305 - Math.round(b.y),
    bob = reduce ? 0 : Math.round(4 * Math.sin(t / 18)),
    a = b.age,
    wide = Math.min(2, aspect),
    h = wide / aspect;
  c.clearRect(0, 0, 640, 360);
  c.save();
  if (!reduce && b.trauma > 0)
    c.translate(
      Math.round(5 * Math.sin(t * 2) * b.trauma ** 2),
      Math.round(4 * Math.cos(t) * b.trauma ** 2),
    );
  function box(x: number, y: number, w: number, h: number, color: number) {
    c.fillStyle = pal[color];
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function monster(cx: number, cy: number, f: number) {
    c.save();
    c.translate(cx, cy);
    c.scale(wide, h);
    if (!stamp(c, 1, f, 0, 0, 136)) fallback(c, 1, f, t);
    c.restore();
  }
  for (let i = 0; i < 34; i++) {
    const px = (i * 173 + Math.floor(t / 7)) % 640,
      py = 295 - ((i * 79 + Math.floor(t / 4)) % 138);
    box(px, py, 2, 2, i % 2 ? 9 : 6);
  }
  // Stepped star glints keep the title silhouette and moon clear.
  for (let i = 0; i < 9; i++) {
    const sx = i % 2 ? 34 + ((i * 59) % 78) : 535 + ((i * 23) % 85);
    const sy = 12 + ((i * 61) % 128);
    const r = 1 + Math.round(1.5 + 1.5 * Math.sin(t / 22 + i));
    box(sx - r, sy, 2 * r + 1, 1, 9);
    box(sx, sy - r - 1, 1, 2 * r + 3, 9);
    box(sx - 1, sy - 1, 3, 3, 4);
  }
  box(x - 30, 302, 60, 5, 1);
  box(441, 302, 80, 4, 1);
  if (b.mode === "won") {
    for (let i = 0; i < 36; i++)
      box(
        480 + Math.sin(i) * i * 4,
        300 - ((i * 53 + t * 2) % 170),
        4,
        5,
        i % 2 ? 9 : 8,
      );
    c.save();
    c.translate(480, 254 + bob);
    c.scale(wide, h);
    if (!stamp(c, 3, 1, 0, 0, 68)) {
      c.translate(-32, -32);
      fallback(c, 3, 1);
    }
    c.restore();
  } else {
    monster(
      480,
      Math.round(299 - 68 * h) + bob,
      b.attack >= 0 && a < 54 ? 4 : b.phase === 2 ? 6 : Math.floor(t / 12) % 4,
    );
    if (b.freeze && !reduce) {
      c.globalCompositeOperation = "lighter";
      monster(480, Math.round(299 - 68 * h) + bob, 0);
      c.globalCompositeOperation = "source-over";
    }
  }
  const p = b.target,
    col = a < 54 ? 9 : 10;
  switch (b.attack) {
    case 0:
      if (a < 64)
        for (let i = 0; i < 64; i++)
          box(
            p + Math.cos(i / 10) * Math.max(37, 97 - a),
            277 + Math.sin(i / 10) * 31,
            4,
            4,
            col,
          );
      break;
    case 1:
      if (a < 68) {
        if (reduce || a % 8 < 6)
          monster(p + 65 + Math.max(0, a - 54) * -10, 230, 6);
        box(p - 65, 308, 130, 3, col);
      }
      break;
    case 2:
      b.pillars.forEach((d, i) => {
        const age = a - 9 * i;
        if (age < 65) {
          box(p + d - 24, 305, 48, 4, age < 54 ? 9 : 10);
          if (age >= 54)
            for (let j = 0; j < 30; j++)
              box(p + d - 21, 300 - j * 6, 42, 4, 10);
        }
      });
      break;
    case 3:
      if (b.pool)
        for (let j = 0; j < 8; j++)
          box(p - 46 + j * 4, 305 - j * 2, 92 - j * 8, 3, j % 2 ? 8 : col);
      break;
    case 4:
      if (a < 65)
        for (let j = 0; j < 7; j++)
          box(0, 304 - j * 6, 640, a >= 54 ? 4 : 1, a >= 54 ? 7 : 9);
      break;
    case 5:
      for (let j = 0; j < 16; j++)
        box(
          a < 54 ? 475 + Math.cos((j * Math.PI) / 8) * 40 : b.orb(j, 0),
          a < 54 ? 240 + Math.sin((j * Math.PI) / 8) * 40 : b.orb(j, 1),
          9,
          9,
          col,
        );
      break;
  }
  let pose =
    b.state === "windup"
      ? 8
      : b.state === "hit"
        ? 8 + b.chain
        : b.state === "recover"
          ? 10
          : b.state === "dash" || b.state === "jump"
            ? 11
            : b.state === "run"
              ? 4 + (Math.floor(t / 6) % 4)
              : Math.floor(t / 16) % 4;
  c.save();
  c.translate(x, y + 4);
  c.scale(wide * (b.dir < 0 && b.state === "run" ? -1 : 1), h);
  if (b.immune > 25 && !reduce) c.globalCompositeOperation = "lighter";
  if (!stamp(c, 0, pose, 0, 0, 90)) fallback(c, 0, pose, t);
  c.restore();
  if (b.state === "hit" || (b.swing > 11 && b.swing < 16))
    for (let i = -40; i <= 40; i++) {
      const dx = Math.round(Math.sqrt(1600 - i * i) * (b.special ? 3 : 1.6));
      box(x + 22 + dx, y - 46 + i, 6, 2, b.special ? 7 : 6);
      box(x + 24 + dx, y - 46 + i, 2, 2, 4);
    }
  c.restore();
  for (const l of b.labels)
    if (l.life) {
      c.save();
      c.translate(
        Math.max(100, Math.min(l.x, 640 - 100 * wide)),
        Math.round(l.y),
      );
      c.scale(wide, h);
      c.font = 'bold 15px "Pixelify Sans Variable"';
      c.textAlign = "center";
      c.lineWidth = 4;
      c.strokeStyle = pal[0];
      c.strokeText(l.text, 0, 0);
      c.fillStyle = pal[9];
      c.fillText(l.text, 0, 0);
      c.restore();
    }
}
