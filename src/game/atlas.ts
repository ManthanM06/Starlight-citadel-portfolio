type Cell = {
  frame: { x: number; y: number; w: number; h: number };
  pivot: { x: number; y: number };
};
export const sheets = [
  "hero-sheet",
  "boss-leviathan",
  "hero-portraits",
  "ui-pack",
  "props-pack",
  "citadel-bg",
] as const;
const frames = new Map<string, { img: HTMLImageElement; cells: Cell[] }>();
export const ready = Promise.all(
  sheets.map(async (name) => {
    const img = new Image(),
      url = import.meta.env.BASE_URL + "sprites/" + name;
    img.src = url + ".png";
    try {
      const [atlas] = await Promise.all([
        name === "citadel-bg"
          ? null
          : fetch(url + ".json").then((r) => r.json()),
        img.decode(),
      ]);
      const cells: Cell[] = atlas
        ? Object.values(atlas.frames)
        : [
            {
              frame: { x: 0, y: 0, w: img.width, h: img.height },
              pivot: { x: 0, y: 0 },
            },
          ];
      if (
        !cells.every(
          ({ frame: f, pivot: p }) =>
            p &&
            f.w > 0 &&
            f.h > 0 &&
            f.x >= 0 &&
            f.y >= 0 &&
            f.x + f.w <= img.width &&
            f.y + f.h <= img.height,
        )
      )
        return;
      frames.set(name, { img, cells });
      if (name === "ui-pack") {
        const c = document.createElement("canvas");
        c.width = c.height = 48;
        stamp(c.getContext("2d")!, 3, 0, 24, 24, 48);
        document.documentElement.style.setProperty(
          "--frame",
          "url(" + c.toDataURL() + ")",
        );
      }
    } catch {
      /* Missing art is handled by the indexed renderer. */
    }
  }),
);
export function stamp(
  ctx: CanvasRenderingContext2D,
  sheet: number,
  i: number,
  x: number,
  y: number,
  w: number,
  h = w,
) {
  const entry = frames.get(sheets[sheet]),
    cell = entry?.cells[i];
  if (!entry || !cell) return false;
  const { frame: f, pivot: p } = cell;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    entry.img,
    f.x,
    f.y,
    f.w,
    f.h,
    Math.round(x - p.x * w),
    Math.round(y - p.y * h),
    w,
    h,
  );
  return true;
}
