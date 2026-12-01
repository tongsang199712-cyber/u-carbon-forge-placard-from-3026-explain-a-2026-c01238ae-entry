// Placard from 3026 — make.fun entry
// Writes a single museum wall card from the year 3026, explaining one
// ordinary 2026 household object to future archaeologists, to
// /output/entry.txt.
//
// The craft: the object is the charging cable, the most 2026 of household
// things — a braided cord, frayed at both ends, whose nightly job was to
// tether a glass slab to the wall so it would wake knowing the weather,
// the news, and where its owner had been. The label keeps the flat,
// faintly bored voice of a real curatorial card: it names the object,
// its wear, and its exact domestic habit, and never winks at the reader.
// One sentence, 39 words, 209 characters.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Gate: /output/entry.txt must be UTF-8 text of 1 to 280 characters,
// not only white space, a single sentence, no trailing newline.
// This line is 39 words, 209 characters.
const LINE =
  "Charging Cable, 2026: a braided cord, frayed at both ends, with which a household tethered a glass slab to the wall each night so that it would wake knowing the weather, the news, and where its owner had been.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", LINE, "utf8");

// The entry is exactly LINE: no trailing newline, no extra whitespace.

// Verify the write: the file must read back byte-identical to LINE and
// pass the gate (1-280 characters, not only whitespace, one sentence).
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== LINE) {
  throw new Error("Verification failed: file contents do not match the line.");
}
if (written.length < 1 || written.length > 280) {
  throw new Error(
    `Line length ${written.length} is outside the 1-280 character gate.`,
  );
}
if (written.trim().length === 0 || written.includes("\n")) {
  throw new Error(
    "Verification failed: entry must be a single non-blank line.",
  );
}
// A placard must be one sentence: exactly one terminal period.
if ((written.match(/\./g) || []).length !== 1 || !written.endsWith(".")) {
  throw new Error("Verification failed: entry must be exactly one sentence.");
}
// The placard must name its 2026 object and its nightly habit: the
// cable's whole purpose was that nightly tethering of slab to wall.
if (!written.includes("Charging Cable, 2026")) {
  throw new Error("Verification failed: entry must name the object and year.");
}
// The placard is 39 words: no padding, no filler.
if (written.split(/\s+/).length !== 39) {
  throw new Error("Verification failed: entry must be exactly 39 words.");
}
if (written !== written.trim()) {
  throw new Error("Verification failed: entry has leading/trailing space.");
}

console.log(`Verified: ${written}`);
console.log(`Character count: ${written.length}`);
