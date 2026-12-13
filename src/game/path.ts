export const start = 56,
  end = 69;
export const names = ["BFS", "Dijkstra", "A*"];
export const costs = ["O(V + E)", "O((V + E) log V)", "O((V + E) log V)"];
export function solve(walls: Set<number>, method: number) {
  const dist = Array(126).fill(Infinity),
    prev: number[] = [],
    order: number[] = [],
    path: number[] = [];
  const q = [start];
  dist[start] = 0;
  const priority = (v: number) =>
    dist[v] +
    (method === 2 ? 13 - (v % 14) + Math.abs(4 - Math.floor(v / 14)) : 0);
  while (q.length) {
    if (method !== 0) q.sort((a, b) => priority(b) - priority(a));
    const v = method === 0 ? q.shift()! : q.pop()!;
    order.push(v);
    if (v === end) {
      for (let i = v; i !== undefined; i = prev[i]) path.unshift(i);
      break;
    }
    for (const w of [v + 1, v + 14, v - 1, v - 14]) {
      if (
        w < 0 ||
        w >= 126 ||
        Math.abs((w % 14) - (v % 14)) > 1 ||
        walls.has(w) ||
        dist[w] <= dist[v] + 1
      )
        continue;
      dist[w] = dist[v] + 1;
      prev[w] = v;
      if (!q.includes(w)) q.push(w);
    }
  }
  return { order, path };
}
