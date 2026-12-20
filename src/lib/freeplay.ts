// The rules of the free-play rounds (match, maze), kept apart from the screens so they can be tested.
import type { MatchPair, PickOption } from "@/games/types";

export type MatchCard = { key: string; pair: string; face: PickOption };

/** Every pair's two cards, mixed once. Never left with each pair side by side in pair order. */
export function shuffleCards(pairs: MatchPair[], random: () => number = Math.random): MatchCard[] {
  const cards: MatchCard[] = pairs.flatMap((pair) => [
    { key: `${pair.id}-a`, pair: pair.id, face: pair.a },
    { key: `${pair.id}-b`, pair: pair.id, face: pair.b },
  ]);
  const inPairOrder = (list: MatchCard[]) =>
    list.every((card, i) => card.pair === list[i % 2 === 0 ? i + 1 : i - 1]?.pair);
  let mixed = cards;
  for (let attempt = 0; attempt < 20 && inPairOrder(mixed); attempt += 1) {
    mixed = [...cards];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const a = mixed[i];
      const b = mixed[j];
      if (a && b) {
        mixed[i] = b;
        mixed[j] = a;
      }
    }
  }
  // A random source that never mixes still must not leave the pairs in order.
  return inPairOrder(mixed) ? [...cards.slice(1), ...cards.slice(0, 1)] : mixed;
}

export type Cell = { row: number; col: number };
export type Maze = { rows: number; cols: number; start: Cell; goal: Cell; cells: string[][] };
export const DIRECTIONS = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
} as const;
export type Direction = keyof typeof DIRECTIONS;

export const cellKey = (cell: Cell) => `${cell.row}-${cell.col}`;

/** Reads a canal: "S" the boat, "G" the goal, "." water, "*" water with a star, "#" land. */
export function parseMaze(grid: string[]): Maze {
  const cells = grid.map((row) => [...row]);
  const where = (mark: string): Cell => {
    const row = cells.findIndex((line) => line.includes(mark));
    return { row, col: cells[row]?.indexOf(mark) ?? -1 };
  };
  return {
    rows: cells.length,
    cols: cells[0]?.length ?? 0,
    start: where("S"),
    goal: where("G"),
    cells,
  };
}

export function cellAt(maze: Maze, cell: Cell): string {
  return maze.cells[cell.row]?.[cell.col] ?? "#";
}

/** The boat sails on water only, one cell up, down, left or right. */
export function canSail(maze: Maze, from: Cell, to: Cell): boolean {
  const near = Math.abs(from.row - to.row) + Math.abs(from.col - to.col) === 1;
  return near && cellAt(maze, to) !== "#";
}

/** The cells next to the boat that it can sail to. */
export function reachable(maze: Maze, from: Cell): Cell[] {
  return Object.values(DIRECTIONS)
    .map((step) => ({ row: from.row + step.row, col: from.col + step.col }))
    .filter((to) => canSail(maze, from, to));
}
