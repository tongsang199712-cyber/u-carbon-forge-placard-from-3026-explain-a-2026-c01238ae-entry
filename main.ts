// Placard from 3026 — a single-line museum label, written to disk.
//
// This program holds one fixed piece of wall text, checks it against
// the exhibit rules, stores it under /output, and then re-reads the
// stored bytes to confirm nothing changed on the way out.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const OUTPUT_PATH: string = "/output/entry.txt";
const MAX_CHARS = 280;

// The label itself, kept as a list of sentence fragments so a stray
// edit to one clause is easy to spot in review. Joining with single
// spaces rebuilds the finished line.
const FRAGMENTS: string[] = [
  "Charging Cable, 2026: a braided cord, frayed at both ends,",
  "with which a household tethered a glass slab to the wall",
  "each night so that it would wake knowing the weather,",
  "the news, and where its owner had been.",
];

function buildLabel(): string {
  return FRAGMENTS.join(" ");
}

// Guard clauses for the exhibit rules. Each failure throws with a
// message naming the rule that was broken.
function assertValidLabel(text: string): void {
  if (typeof text !== "string") {
    throw new Error("label must be a string");
  }
  const trimmedLength = text.trim().length;
  if (trimmedLength === 0) {
    throw new Error("label must not be blank");
  }
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`label length ${text.length} is outside 1-${MAX_CHARS}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("label must fit on one line");
  }
  // Round-trip through UTF-8: a label that cannot survive the trip
  // would not survive being printed either.
  const roundTripped = Buffer.from(text, "utf8").toString("utf8");
  if (roundTripped !== text) {
    throw new Error("label is not clean UTF-8 text");
  }
}

async function main(): Promise<void> {
  const label = buildLabel();
  assertValidLabel(label);

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  // No trailing newline: the file should contain the label and only
  // the label.
  await writeFile(OUTPUT_PATH, label, { encoding: "utf8" });

  const saved = await readFile(OUTPUT_PATH, { encoding: "utf8" });
  if (saved !== label) {
    throw new Error("saved file does not match the intended label");
  }

  console.log(`Wrote ${label.length} characters to ${OUTPUT_PATH}`);
}

await main();
