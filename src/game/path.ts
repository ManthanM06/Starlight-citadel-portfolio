export const start = 56,
  end = 69;
export const names = ["BFS", "Dijkstra", "A*"];
export const costs = ["O(V + E)", "O((V + E) log V)", "O((V + E) log V)"];
export function solve(walls: Set<number>, method: number) {
  const dist = Array(126).fill(Infinity),
    prev: number[] = [],
    order: number[] = [],
    path: number[] = [];
  // A FIFO queue for BFS and a binary min-heap for weighted priorities.
  const q = [start],
    closed = new Set<number>();
  let head = 0;
  dist[start] = 0;
  const priority = (v: number) =>
    dist[v] +
    (method === 2 ? 13 - (v % 14) + Math.abs(4 - Math.floor(v / 14)) : 0);
  const positions = new Map([[start, 0]]);
  function swap(i: number, j: number) {
    [q[i], q[j]] = [q[j], q[i]];
    positions.set(q[i], i);
    positions.set(q[j], j);
  }
  function enqueue(w: number) {
    if (!method) {
      q.push(w);
      return;
    }
    let i = positions.get(w) ?? q.length;
    q[i] = w;
    positions.set(w, i);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (priority(q[parent]) <= priority(q[i])) break;
      swap(i, parent);
      i = parent;
    }
  }
  function extract() {
    if (!method) return q[head++];
    swap(0, q.length - 1);
    const v = q.pop()!;
    positions.delete(v);
    let i = 0;
    while (i * 2 + 1 < q.length) {
      let j = i * 2 + 1;
      if (j + 1 < q.length && priority(q[j + 1]) < priority(q[j])) j++;
      if (priority(q[i]) <= priority(q[j])) break;
      swap(i, j);
      i = j;
    }
    return v;
  }
  while (q.length > head) {
    const v = extract();
    closed.add(v);
    order.push(v);
    if (v === end) {
      for (let i = v; i !== undefined; i = prev[i]) path.push(i);
      path.reverse();
      break;
    }
    for (const w of [v + 1, v + 14, v - 1, v - 14]) {
      if (
        w < 0 ||
        w >= 126 ||
        Math.abs((w % 14) - (v % 14)) > 1 ||
        walls.has(w) ||
        closed.has(w) ||
        dist[w] <= dist[v] + 1
      )
        continue;
      dist[w] = dist[v] + 1;
      prev[w] = v;
      enqueue(w);
    }
  }
  return { order, path };
}
