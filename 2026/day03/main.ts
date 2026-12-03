import { readFileSync } from "fs";

const prob1TestInput = [
  [
    "#...#",
    ".....",
    ".....",
    ".....",
    "#...#",
  ], // 1
  [
    ".#..#",
    ".....",
    ".....",
    ".#..#",
    ".....",
  ], // 1
  [
    ".....",
    ".....",
    ".##..",
    ".##..",
    ".....",
  ], // 1
  [
    "#.###",
    ".##.#",
    "##.##",
    ".#.#.",
    ".##.#",
  ], // 1
  [
    "#..#",
    ".##.",
    ".##.",
    "#..#",
  ], // 2
  [
    "#...#",
    ".....",
    "..#.#",
    ".....",
    "#.#.#",
  ], // 2
  [
    "#...#..",
    ".......",
    "..#...#",
    ".......",
    "#...#..",
    ".......",
    "..#...#",
  ], // 2
  [
    ".##..",
    ".##.#",
    ".....",
    "#.##.",
    "..##.",
  ], // 2
  [
    "#.#.#",
    ".....",
    "#.#.#",
    ".....",
    "#.#.#",
  ], // 5
  [
    "#####",
    "#####",
    "#####",
    "#####",
    "#####"
  ], // 30
].map(inp => inp.map(l => l.split("")));

const prob2TestInput = [
  [
    "#...#",
    ".....",
    ".....",
    ".....",
    "#...#",
  ], // 1
  [
    ".#...",
    "....#",
    ".....",
    "#....",
    "...#.",
  ], // 1
  [
    "..#..",
    ".....",
    "#...#",
    ".....",
    "..#..",
  ], // 1
  [
    "....#..",
    ".......",
    "#......",
    ".......",
    "......#",
    ".......",
    "..#....",
  ], // 1
  [
    "#..#..#",
    ".......",
    ".......",
    "#..#..#",
    ".......",
    ".......",
    "#..#..#",
  ], // 6
  [
    "..#....",
    "....#..",
    ".#....#",
    "...#...",
    "#....#.",
    "..#....",
    "....#..",
  ], // 6
  [
    "#.###",
    ".##.#",
    "##.##",
    ".#.#.",
    ".##.#",
  ], // 5
  [
    "#######",
    "#######",
    "#######",
    "#######",
    "#######",
    "#######",
    "#######",
  ], // 196
].map(inp => inp.map(l => l.split("")));


class Point {
  constructor(
    public readonly y: number,
    public readonly x: number
  ) {}

  equals(other: Point): boolean {
    return this.y === other.y && this.x === other.x;
  }

  static cmp(a: Point, b: Point): number {
    return b.y === a.y ? a.x - b.x : a.y - b.y;
  }
}

class Square {
  readonly p0: Point;
  readonly p1: Point;
  readonly p2: Point;
  readonly p3: Point;

  constructor(
    p0: Point,
    p1: Point,
    p2: Point,
    p3: Point
  ) {
    const pointsSorted = [p0, p1, p2, p3].sort(Point.cmp);
    this.p0 = pointsSorted[0];
    this.p1 = pointsSorted[1];
    this.p2 = pointsSorted[2];
    this.p3 = pointsSorted[3];
  }

  equals(other: Square): boolean {
    return this.p0.equals(other.p0) &&
           this.p1.equals(other.p1) &&
           this.p2.equals(other.p2) &&
           this.p3.equals(other.p3);
  }
}

/**
 * Slow O(n) lookup using array
 */
class SquareSet {
  private readonly squares: Square[] = [];

  add(square: Square): boolean {
    if (this.has(square)) {
      return false;
    }

    this.squares.push(square);
    return true;
  }

  has(square: Square): boolean {
    return this.squares.some(s => s.equals(square));
  }

  size(): number {
    return this.squares.length;
  }
}

const filemap = (
  fpath: string,
  sep: string = "\n",
  lineMapper: (l: string) => any = (l: string) => l.split("")
): string[] => {
  return readFileSync(fpath, "utf8")
  .trim()
  .split(sep)
  .map(lineMapper);
};

const inBounds = (y: number, x: number, len: number): boolean => {
  return y >= 0 && y < len && x >= 0 && x < len;
};

const isSquare = (grid: string[][], y: number, x: number, len: number): boolean => {
  return grid[y][x] === '#' &&
         grid[y][x+len] === '#' &&
         grid[y+len][x] === '#' &&
         grid[y+len][x+len] === '#';
};

const prob1 = (grid: string[][]): number => {
  let squaresCnt = 0;

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid.length; x++) {
      for (let len = 1; y+len < grid.length && x+len < grid.length; len++) {
        if (isSquare(grid, y, x, len)) {
          squaresCnt++;
        }
      }
    }
  }

  return squaresCnt;
};

const findRotatedSquares = (grid: string[][], squares: SquareSet, y: number, x: number): void => {
  const size = grid.length;

  for (let dy = 0; y+dy < size; dy++) {
    for (let dx = 0; x+dx < size; dx++) {
      if (dy === 0 && dx === 0) {
        continue;
      }

      const y2 = y+dy;
      const x2 = x+dx;

      if (grid[y2][x2] !== "#") {
        continue;
      }

      const y3 = y2+dx;
      const x3 = x2-dy;
      const y4 = y3-dy;
      const x4 = x3-dx;

      if (!(inBounds(y3, x3, size) && inBounds(y4, x4, size))) {
        continue;
      }
      if (grid[y3][x3] !== "#" || grid[y4][x4] !== "#") {
        continue;
      }

      squares.add(new Square(
        new Point(y, x),
        new Point(y2, x2),
        new Point(y3, x3),
        new Point(y4, x4),
      ))
    }
  }
};

const prob2 = (grid: string[][]): number => {
  const size = grid.length;
  const squares = new SquareSet();

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x] !== "#") {
        continue;
      }
      findRotatedSquares(grid, squares, y, x);
    }
  }

  return squares.size();
};

const main = (): void => {
  const useTestInput = process.argv[2] === undefined;
  const realInp = !useTestInput && filemap(process.argv[2]);

  if (realInp) {
    console.log(`Reading input from '${process.argv[2]}'`);
  } else {
    console.log("No input file argument passed, using test input");
  }

  if (realInp) {
    console.log("Problem1:", prob1(realInp));
    console.log("Problem2:", prob2(realInp));
  } else {
    const prob1Expected = [1,1,1,1,2,2,2,2,5,30];
    const prob1Results = prob1TestInput.map(inp => prob1(inp));
    console.log("Problem1:", prob1Results.join(", "), "- Correct:", prob1Results.every((cnt, i) => cnt === prob1Expected[i]));

    const prob2Expected = [1,1,1,1,6,6,5,196];
    const prob2Results = prob2TestInput.map(inp => prob2(inp));
    console.log("Problem2:", prob2Results.join(", "), "- Correct:", prob2Results.every((cnt, i) => cnt === prob2Expected[i]));
  }
};

main();
