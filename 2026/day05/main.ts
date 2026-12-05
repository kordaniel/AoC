import { readFileSync } from "fs";

const testInput = [
  "[9] [*9] [/2] [1->9] [oct] [bksp]",
];

const filemap = (
  fpath: string,
  sep: string = "\n",
  lineMapper: (l: string) => any = (l: string) => l,
): any[] => {
  return readFileSync(fpath, "utf8")
    .trim()
    .split(sep)
    .map(lineMapper);
};

enum TButtonCb {
  Appender,
  Multiplier,
  Divider,
  Replacer,
  DecimalToOctal,
  Remover
}

const createBtnClosure = (
  type: TButtonCb,
  ...captureArgs: number[]
): (displayNum: number) => number => {
  switch (type) {
    case TButtonCb.Appender:
      return (displayNum: number) => 10 * displayNum + captureArgs[0];
    case TButtonCb.Multiplier:
      return (displayNum: number) => captureArgs[0] * displayNum;
    case TButtonCb.Divider:
      return (displayNum: number) => Math.floor(displayNum / captureArgs[0]);
    case TButtonCb.Replacer:
      return (displayNum: number) => {
        const a = captureArgs[0]; // NOTE: a digit, not longer numbers but one integer
        const b = captureArgs[1]; // NOTE: a digit, not longer numbers but one integer

        if (displayNum === a) {
          return displayNum === a ? b : a;
        };

        let result = 0;
        let i = 1;

        while (displayNum > 0) {
          const rem = displayNum % 10;
          displayNum = Math.floor(displayNum / 10);

          if (rem === a) {
            result += i * b;
          } else {
            result += i * rem;
          }

          i *= 10;
        }

        return result;
      };
    case TButtonCb.DecimalToOctal:
      return (displayNum: number) => {
        let asOctal = 0;
        let i = 1;

        while (displayNum > 0) {
          const rem = displayNum % 8;
          displayNum = Math.floor(displayNum / 8);

          asOctal += i * rem;
          i *= 10;
        }

        return asOctal;
      };
    case TButtonCb.Remover:
      return (displayNum: number) => {
        return Math.floor(displayNum / 10);
      };
  }
};

const parseInput = (input: string): Array<(displayNumber: number) => number> => {
  return input.split(" ")
      .map(btn => btn.replace(/^[\[\]]|[\[\]]$/g, ""))
      .map(btn => {
        switch (btn) {
          case "oct":  return createBtnClosure(TButtonCb.DecimalToOctal);
          case "bksp": return createBtnClosure(TButtonCb.Remover);
          default:
            if (btn.startsWith("*")) {
              return createBtnClosure(TButtonCb.Multiplier, parseInt(btn.slice(1)));
            }
            if (btn.startsWith("/")) {
              return createBtnClosure(TButtonCb.Divider, parseInt(btn.slice(1)));
            }
            if (btn.includes("->")) {
              const [a, b] = btn.split("->").map(v => parseInt(v));
              return createBtnClosure(TButtonCb.Replacer, a, b);
            }
            return createBtnClosure(TButtonCb.Appender, parseInt(btn));
        }
      });
};

const findReachableNumbers = (
  displayNum: number,
  left: number, // button presses
  buttons: Array<(displayNumber: number) => number>,
  seen: Map<number, Set<number>>
): void => {
  if (left === 0) {
    return 0;
  }

  for (const btn of buttons) {
    const next = btn(displayNum);

    if (seen.get(next)?.has(left-1)) {
      continue;
    }

    if (!seen.has(next)) {
      seen.set(next, new Set());
    }
    seen.get(next).add(left-1);

    findReachableNumbers(next, left-1, buttons, seen);
  }
};

const prob1 = (buttons: Array<(displayNumber: number) => number>): number => {
  const seen = new Map();
  findReachableNumbers(0, 3, buttons, seen);
  return Array.from(seen.keys()).reduce((a,c) => a+c);
};

const prob2 = (buttons: Array<(displayNumber: number) => number>): number => {
  const seen = new Set();
  const stack = [0];
  let sum = 0;

  while (stack.length > 0) {
    const cur = stack.pop();

    for (const btn of buttons) {
      const next = btn(cur);
      if (next > 9999 || seen.has(next)) {
        continue;
      }

      stack.push(next);
      seen.add(next);
      sum += next;
    }
  }

  return sum;
};

const main = (): void => {
  const useTestInput = process.argv[2] === undefined;
  const realInp = !useTestInput && filemap(fpath = process.argv[2], "\n", parseInput).flat();

  if (realInp) {
    console.log(`Reading input from '${process.argv[2]}'`);
  } else {
    console.log("No input file argument passed, using test input");
  }

  if (realInp) {
    console.log("Problem1:", prob1(realInp));
    console.log("Problem2:", prob2(realInp));
  } else {
    const testInp = testInput.map(l => parseInput(l));

    const prob1Expected = [4268];
    const prob1Results = testInp.map(inp => prob1(inp));
    console.log("Problem1:", prob1Results.join(", "), "- Correct:", prob1Results.every((cnt, i) => cnt === prob1Expected[i]));

    const prob2Expected = [35332647];
    const prob2Results = testInp.map(inp => prob2(inp));
    console.log("Problem2:", prob2Results.join(", "), "- Correct:", prob2Results.every((cnt, i) => cnt === prob2Expected[i]));
  }
};

main();
