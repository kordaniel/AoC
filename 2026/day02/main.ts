import { readFileSync } from "fs";

const prob1TestInput = [
  "obbvb",  // 16
  "roygbv", // 11
  "vbgyor", // 30
  "vvvvvv"  // 35
].map(s => s.split(""));

const prob2TestInput = [
  "rybryb",            // rrbbyy = 32
  "vrvbvg",            // rvvvbg = 33
  "groovyyoyo",        // 55
  "roygbvroygbvroygbv" // 103
].map(s => s.split(""));

const charToIdx = (c: string): number => {
  return c.charCodeAt(0) - "a".charCodeAt(0);
};

const startWaypoint = "r";
const waypointsPattern = "roygbv".split("");

const waypointsDistances = waypointsPattern.map((_, i) =>
  waypointsPattern.map((_, j) => j > i ? j - i : waypointsPattern.length - i + j)
);

const idxOfWaypointChar = waypointsPattern.reduce((acc, cur, i) => {
  acc.set(charToIdx(cur), i);
  return acc;
}, new Map());

const filemap = (fpath: string, sep: string = "\n"): string[] => {
  return readFileSync(fpath, "utf8")
  .trim()
  .split(sep);
};

const prob1 = (program: string[]): number => {
  let prevIdx = idxOfWaypointChar.get(charToIdx(startWaypoint));

  return program.reduce((acc, cur) => {
    const curIdx = idxOfWaypointChar.get(charToIdx(cur));
    const curDist = waypointsDistances[prevIdx][curIdx];
    prevIdx = curIdx;
    return acc + curDist;
  }, 0);
};

const prob2 = (program: string[]): number => {
  const remainingwaypoints = program.reduce((acc, cur) => {
    const charIdx = idxOfWaypointChar.get(charToIdx(cur));
    acc.set(charIdx, acc.has(charIdx) ? acc.get(charIdx) + 1 : 1)
    return acc;
  }, new Map());

  let prevIdx = idxOfWaypointChar.get(charToIdx(startWaypoint));
  let dist = 0;

  while (remainingwaypoints.size !== 0) {
    let maxDist = -1;
    let maxDistIdx = -1;
    let maxDistRem = -1;

    for (const [charIdx, remainingCnt] of remainingwaypoints.entries()) {
      const curDist = waypointsDistances[prevIdx][charIdx];
      if (curDist > maxDist) {
        maxDist = curDist;
        maxDistIdx = charIdx;
        maxDistRem = remainingCnt;
      }
    }

    dist += maxDist;
    prevIdx = maxDistIdx;

    if (maxDistRem === 1) {
      remainingwaypoints.delete(maxDistIdx);
    } else {
      remainingwaypoints.set(maxDistIdx, maxDistRem - 1);
    }
  }

  return dist;
};

const main = (): void => {
  const useTestInput = process.argv[2] === undefined;
  const realInp = !useTestInput && filemap(process.argv[2], "");

  if (realInp) {
    console.log(`Reading input from '${process.argv[2]}'`);
  } else {
    console.log("No input file argument passed, using test input");
  }

  if (realInp) {
    console.log("Problem1:", prob1(realInp));
    console.log("Problem2:", prob2(realInp));
  } else {
    console.log("Problem1:");
    console.log(prob1TestInput
      .map(inp => `${inp.join("")} -> ${prob1(inp)}`)
      .join("\n")
    );

    console.log("Problem2:");
    console.log(prob2TestInput
      .map(inp => `${inp.join("")} -> ${prob2(inp)}`)
      .join("\n")
    );
  }
};

main();
