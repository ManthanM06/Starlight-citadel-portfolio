export const name = "Manthan";
export const intro =
  "I build machine learning models, full-stack apps and backend systems.";
export const contacts = {
  GitHub: "https://github.com/ManthanM06",
  LinkedIn: "",
  LeetCode: "",
  email: "manthan@example.com",
};
export const classes = [
  {
    title: "ML Arcanist",
    color: "arcane",
    focus: "Model evaluation",
    nodes: [
      [
        "Python",
        "A vectorized batch cuts interpreter overhead but needs more working memory.",
      ],
      [
        "PyTorch",
        "A replay buffer breaks correlations between training steps at the cost of storing old transitions.",
      ],
      [
        "Recall@10",
        "I compare approximate results to exact neighbors. Faster search can quietly drop relevant matches.",
      ],
    ],
  },
  {
    title: "Backend Architect",
    color: "matcha",
    focus: "Reliable services",
    nodes: [
      [
        "C++",
        "Contiguous vectors improve cache locality. Growth can invalidate references.",
      ],
      [
        "PostgreSQL",
        "An index helps reads but adds work to every write. I check the query plan first.",
      ],
      [
        "Redis",
        "A cache saves database trips. Short expirations keep stale reads bounded.",
      ],
    ],
  },
  {
    title: "Web Artificer",
    color: "sky",
    focus: "Responsive interfaces",
    nodes: [
      [
        "TypeScript",
        "Types catch mistakes at build time. API responses still need runtime checks.",
      ],
      [
        "React",
        "Optimistic updates make a board feel immediate, provided failed edits can roll back.",
      ],
      [
        "Socket.IO",
        "Live events cut polling traffic. Reconnecting clients need a snapshot to recover gaps.",
      ],
    ],
  },
  {
    title: "Algo Tactician",
    color: "gold",
    focus: "500+ LeetCode problems",
    nodes: [
      ["Graphs", "BFS finds shortest paths when every edge costs the same."],
      [
        "Heaps",
        "A priority queue adds logarithmic work but lets Dijkstra settle cheaper paths first.",
      ],
      [
        "A*",
        "A tight lower bound saves exploration. An overestimate can miss the shortest path.",
      ],
    ],
  },
];
const portfolio = [
  {
    title: "VecDB",
    rank: "S",
    type: "Backend",
    repo: "VecDB",
    summary: "Search for similar vectors in C++20.",
    flow: ["REST", "HNSW", "SIMD", "Top 10"],
    decision:
      "The graph skips most distance calculations. I compare the returned neighbors against an exact scan to measure what that shortcut costs.",
    metric: "≈92% recall@10 on 10,000 random 128-dimensional vectors.",
    live: "",
  },
  {
    title: "FlowBoard",
    rank: "S",
    type: "Web",
    repo: "FlowBoard",
    summary: "Keep a shared Kanban board in sync.",
    flow: ["React", "NestJS", "Postgres", "Socket.IO"],
    decision:
      "Socket events keep teammates in sync while PostgreSQL holds the durable board. After a disconnect the client needs to reconcile with stored state.",
    metric: "2 workspace roles across 9 implementation phases.",
    live: "",
  },
  {
    title: "2048 ML Agent",
    rank: "A",
    type: "ML",
    repo: "2048-ml-agent",
    summary: "Train a deep Q-network to choose the next move.",
    flow: ["Board", "State", "DQN", "Move"],
    decision:
      "Separating the environment from the training loop lets me test legal moves independently of the model. Checkpoints make evaluation repeatable.",
    metric: "4 directions evaluated per board state.",
    live: "",
  },
  {
    title: "Routely",
    rank: "A",
    type: "Web",
    repo: "Routely",
    summary: "Compare trips across the Mumbai region.",
    flow: ["React", "Planner v2", "Routes", "Fares"],
    decision:
      "The planner handles multimodal routes while the interface keeps price and transfers visible. A faster trip can still mean more changes.",
    metric: "3 comparison points per journey — route, fare and transfers.",
    live: "",
  },
];
const fixture = import.meta.env.DEV
  ? new URLSearchParams(location.search).get("data")
  : null;
export const projects =
  fixture === "empty"
    ? []
    : fixture === "one"
      ? portfolio.slice(0, 1)
      : fixture === "1000"
        ? Array.from({ length: 1000 }, (_, i) => ({
            ...portfolio[i % 4],
            repo: "sample-" + i,
            title: "Archive " + (i + 1),
          }))
        : fixture === "worst"
          ? portfolio.map((p, i) => ({
              ...p,
              title: [
                "DistributedVectorSearchAndRecommendationEngine",
                "東京の交通案内 🚆",
                "Q",
                "Aleksandra Wiśniewska-Kowalczyk",
              ][i],
              summary: i ? p.summary : "",
            }))
          : portfolio;
// Example data pending confirmation
export const solved = 500,
  difficulties = [
    ["Easy", 155],
    ["Medium", 280],
    ["Hard", 65],
  ] as const;
export const patterns = [
  [
    "Sliding window",
    "Shrink the left edge as soon as the window breaks its constraint.",
  ],
  ["Graphs", "Mark nodes when you enqueue them to avoid duplicate work."],
  ["DP", "Write down the smallest state that determines the next decision."],
];
export const books = [
  [
    "Atomic Habits",
    "Make the next repetition easy. I leave a small failing test for tomorrow.",
  ],
  [
    "Deep Work",
    "One quiet block is enough to trace a bug across three services.",
  ],
  [
    "Designing Data-Intensive Applications",
    "Ask which failure a replica can actually survive.",
  ],
  ["The Pragmatic Programmer", "Automate the task you keep putting off."],
  ["The Hobbit", "Leave room in the plan for a detour."],
  ["Clean Code", "Give a function a name that explains why it exists."],
];
export const weeks = [
  "3030201",
  "1203030",
  "2020200",
  "3030120",
  "1303020",
  "3020300",
  "2030130",
  "1020302",
  "0302030",
  "3020302",
  "2030301",
  "3020302",
];
