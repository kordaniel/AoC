import { readFileSync } from "fs";

const prob1TestInput = [
  [
    "rgbrgbrgbr", // 3
    "?rv",        // 2
    "o??v???y",   // 5
    "??bg?v??",   // 4
    "??b?????",   // 1
    "???"         // 1
  ], // sum       // 16
];

const prob2TestInput = [
  [
    "rro??",
    "?g",
    "?g???",
    "??r?????",
    "??g?",
    "??",
    "yy?v?o",
    "???v",
    "b?g??",
    "?y??v?or",
    "????r?o",
    "??",
    "?????",
    "?r??v?r",
  ], // 16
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

const areConsideredEqual = (prefix: string, barcodeSlice: string): boolean => {
  if (prefix.length !== barcodeSlice.length) {
    throw new Error("");
  }

  for (let i = 0; i < prefix.length; i++) {
    if (barcodeSlice[i] === "?") {
      continue;
    } else if (prefix[i] !== barcodeSlice[i]) {
      return false;
    }
  }
  return true;
};

const isPrefix = (prefix: string, target: string): boolean => {
  if (prefix.length === 0) {
    return false;
  }

  for (let i = 0; i < Math.ceil(target.length / prefix.length); i++) {
    const startIdx = i * prefix.length;
    const endIdx = (i+1) * prefix.length;

    if (endIdx > target.length) {
      return areConsideredEqual(
        prefix.slice(0, target.length - startIdx),
        target.slice(startIdx, target.length)
      );
    } else if (!areConsideredEqual(prefix, target.slice(startIdx, endIdx))) {
      return false;
    }
  }

  return true;
};

const findShortestInstruction = (
  prefix: string,
  barcode: string,
  colsAlphabet: string[]
): number => {
  if (colsAlphabet.length === 0) {
    return 1; // barcode consists of only '?' => any color can be repeated over the whole barcode
  }
  if (prefix.length > barcode.length) {
    return Number.MAX_SAFE_INTEGER;
  }
  if (prefix.length > 0 && isPrefix(prefix, barcode)) {
    return prefix.length;
  }

  let shortestFoundLen = Number.MAX_SAFE_INTEGER;

  for (const c of colsAlphabet) {
    if (barcode[prefix.length] !== "?" && c !== barcode[prefix.length]) {
      continue;
    }

    const nextPrefix = `${prefix}${c}`;
    if (nextPrefix.length >= shortestFoundLen) {
      continue;
    }

    shortestFoundLen = Math.min(
      shortestFoundLen,
      findShortestInstruction(nextPrefix, barcode, colsAlphabet)
    );
  }

  return shortestFoundLen;
};

const findShortestInstructionFast = (barcode: string): number => {
  for (let len = 1; len <= barcode.length; len++) {
    let isPrefix = true;
    const segment = barcode.slice(0, len).split("");

    for (let i = 0; i < barcode.length; i += len) {
      const n = Math.min(i+len, barcode.length);
      if (segment.join("").slice(0, n-i) === barcode.slice(i, n)) {
        continue;
      }

      for (let j = 0; j < len && i+j < barcode.length; j++) {
        const segChar = segment[j];
        const barChar = barcode[i+j];

        if (barChar === "?" || segChar === barChar) {
          continue;
        } else if (segChar === "?") {
          segment[j] = barChar;
        } else {
          isPrefix = false;
          break;
        }
      }

      if (!isPrefix) {
        break;
      }
    }

    if (isPrefix) {
      return segment.length;
    }
  }

  throw new Error("No solution found.....");
};

const getColors = (barcode: string): string[] => {
  return Array.from(barcode
    .split("")
    .filter(b => b !== "?")
    .reduce((a, c) => a.add(c), new Set())
  );
};

const prob1 = (barcodes: string[]): number => {
  return barcodes
    .map(bc => findShortestInstruction("", bc, getColors(bc)))
    .reduce((a, c) => a+c, 0);
};

const prob2 = (barcodes: string[]): number => {
  const barcode = barcodes.join("");
  return findShortestInstructionFast(barcode);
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
    const prob1Expected = [16];
    const prob1Results = prob1TestInput.map(inp => prob1(inp)); // 3, 2, 5, 4, 1, 1 == 16
    console.log("Problem1:", prob1Results.join(", "), "- Correct:", prob1Results.every((cnt, i) => cnt === prob1Expected[i]));

    const prob2Expected = [16];
    const prob2Results = prob2TestInput.map(inp => prob2(inp));
    console.log("Problem2:", prob2Results.join(", "), "- Correct:", prob2Results.every((cnt, i) => cnt === prob2Expected[i]));
  }
};

main();
