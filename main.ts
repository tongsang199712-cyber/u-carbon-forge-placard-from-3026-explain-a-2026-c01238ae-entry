// Placard from 3026 — a single-line museum label, written to disk.
//
// Flow: assemble the fixed wall text from its fragments, run each
// exhibit rule as its own small check, store the label under
// /output, then verify the stored file byte-for-byte against the
// intended UTF-8 bytes.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const ENTRY_FILE: string = "/output/entry.txt";
const CHAR_LIMIT = 280;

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

// Exhibit rules, one small check per rule. Each check throws with a
// message naming the rule that was broken.
function checkIsString(text: string): void {
  if (typeof text !== "string") {
    throw new Error("label must be a string");
  }
}

function checkNotBlank(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("label must not be blank");
  }
}

function checkWithinLimit(text: string): void {
  if (text.length < 1 || text.length > CHAR_LIMIT) {
    throw new Error(`label length ${text.length} is outside 1-${CHAR_LIMIT}`);
  }
}

function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("label must fit on one line");
  }
}

// Round-trip through UTF-8: a label that cannot survive the trip
// would not survive being printed either.
function checkCleanUtf8(text: string): void {
  const roundTripped = Buffer.from(text, "utf8").toString("utf8");
  if (roundTripped !== text) {
    throw new Error("label is not clean UTF-8 text");
  }
}

function assertValidLabel(text: string): void {
  checkIsString(text);
  checkNotBlank(text);
  checkWithinLimit(text);
  checkSingleLine(text);
  checkCleanUtf8(text);
}

// Post-write self-check: compare the file's raw bytes against the
// intended UTF-8 encoding, byte by byte — a string comparison alone
// would not catch a stray BOM, a re-encoded character, or a trailing
// newline added on the way out.
function assertBytesMatch(expected: Buffer, actual: Buffer): void {
  if (actual.length !== expected.length) {
    throw new Error(
      `saved file is ${actual.length} bytes, expected ${expected.length}`,
    );
  }
  for (let offset = 0; offset < expected.length; offset += 1) {
    if (actual[offset] !== expected[offset]) {
      throw new Error(`saved file differs from the label at byte ${offset}`);
    }
  }
  if (!actual.equals(expected)) {
    throw new Error("saved file does not match the intended label bytes");
  }
}

async function main(): Promise<void> {
  const placardText = buildLabel();
  assertValidLabel(placardText);

  await mkdir(dirname(ENTRY_FILE), { recursive: true });
  // No trailing newline: the file should contain the label and only
  // the label.
  await writeFile(ENTRY_FILE, placardText, { encoding: "utf8" });

  // Read back as raw bytes (no encoding) and self-check byte-for-byte.
  const savedBytes = await readFile(ENTRY_FILE);
  assertBytesMatch(Buffer.from(placardText, "utf8"), savedBytes);

  console.log(`Wrote ${placardText.length} characters to ${ENTRY_FILE}`);
}

await main();
