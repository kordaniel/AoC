import { readFileSync } from "fs";

const test_input = [
  "57",
  "57",
  "55",
  "57",
  "76",
  "78",
  "57",
  "45",
  "43",
  "78",
  "43",
  "76",
  "43",
  "78",
  "57",
  "45",
  "57",
  "76",
  "43",
  "43",
  "76"
];

const filemap = (fpath: string, sep: string = "\n"): string[] => {
  return readFileSync(fpath, "utf8")
    .split(sep)
    .filter(l => l);
};

/**
 * @returns [[id, count], ..] - Array holding "tuples" of each id and its count
 */
const countIds = (ids: string[]): Array<[number, number]> => {
  return Object.entries(
    ids.reduce((a, c) => {
      if (a[c]) {
        a[c]++;
      } else {
        a[c] = 1;
      }
      return a;
    },
    {})
  ).map(kv => [parseInt(kv[0]), kv[1]]);
};

const prob1 = (idsCount: Array<[number, number]>): number => {
  return idsCount
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .reduce((a, c) => a * c[0], 1);
};

const prob2 = (idsCount: Array<[number, number]>): number => {
  return idsCount
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .reduce((a, c) => a * c[0], 1);
};

const main = (): void => {
  if (process.argv[2] === undefined) {
    console.log("No input file argument passed, using test input");
  } else {
    console.log(`Reading input from '${process.argv[2]}'`);
  }
  const inp = process.argv[2] !== undefined ? filemap(process.argv[2]) : test_input;
  const idCounts = countIds(inp);
  console.log("Problem1:", prob1(idCounts));
  console.log("Problem2:", prob2(idCounts))
};

main();
