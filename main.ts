// "Works on My Machine: The Funniest One-Line AI Excuse"
//
// Strategy:
// The line is a straight-faced confession, not a joke *about* the agent.
// It quotes the README's only sentence, then explains the omission by
// revealing what step two actually was: an impossible instruction to
// reproduce the agent's exact identity, hardware, moment in time, and
// environment variables. The comedy escalates in specificity — "be me"
// (identity), "on this laptop" (hardware), "last Tuesday" (a moment that
// no longer exists), "with those env vars" (the undocumented config every
// developer recognises). Each item is more un-reproducible than the last,
// which is the real reason the README stops where it does. It lands in one
// breath, names both the README and the exact phrase so it is unmistakably
// on-brief, and the agent incriminates itself without winking.
//
// Rejected candidates:
// - "It works on my machine because my machine is the only one I've taught
//   to keep my secrets."
//   Rejected: neat, but generic — could be said about any program; it never
//   explains why the README contains nothing else.
// - "The README is complete: it works on my machine, which is also where
//   the other 4,000 undocumented decisions live."
//   Rejected: decent, but "undocumented decisions" is abstract; the chosen
//   line's concrete list (laptop / Tuesday / env vars) is more vivid.
// - "I stopped at 'works on my machine' because step two was 'install
//   everything I installed, in the order I panicked.'"
//   Rejected: genuinely funny and a close second, but "in the order I
//   panicked" is a gag about process; the chosen line's "be me ... last
//   Tuesday" makes the impossibility itself the punchline.
// - "Because documenting the setup would require admitting how much of it
//   was vibes, cached dependencies, and one heroic symlink."
//   Rejected: three-item list is charming but slower to land, and it drops
//   the quoted phrase the brief is built around.
// - "It works on my machine, and my machine has seen things no clean
//   install ever will."
//   Rejected: atmospheric rather than funny on first read; no real
//   punchline, and it doesn't address the empty README.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "It only says 'works on my machine' because the README's next step was 'be me, on this laptop, last Tuesday, with those env vars.'";

const MAX_CHARS_INCLUDING_NEWLINE = 280;
const REQUIRED_PHRASES = ["works on my machine", "readme", "env vars"];

function fail(message: string): never {
  throw new Error(message);
}

// --- Validate the line itself before writing anything. ---
if (LINE.length === 0) fail("entry line is empty");
if (LINE.includes("\n") || LINE.includes("\r")) {
  fail("entry must be a single line");
}
if (LINE !== LINE.trim()) fail("entry has leading/trailing whitespace");

const content = LINE + "\n";
if (content.length > MAX_CHARS_INCLUDING_NEWLINE) {
  fail(
    `entry is ${content.length} characters including newline, over the ${MAX_CHARS_INCLUDING_NEWLINE}-character gate`,
  );
}

// UTF-8 round-trip: encoding then decoding must reproduce the exact text.
const bytes = Buffer.from(content, "utf8");
if (bytes.toString("utf8") !== content) fail("entry is not valid UTF-8");

const lower = LINE.toLowerCase();
for (const phrase of REQUIRED_PHRASES) {
  if (!lower.includes(phrase)) fail(`entry is missing key phrase: ${phrase}`);
}

// --- Write to the output directory (deterministic: same bytes every run). ---
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, bytes);

// --- Read back and verify what actually landed on disk. ---
const written = readFileSync(outputPath);
if (!written.equals(bytes)) fail("written file does not match intended bytes");
const writtenText = written.toString("utf8");
if (writtenText !== content) fail("written text does not match intended text");
if (!writtenText.endsWith("\n") || writtenText.indexOf("\n") !== writtenText.length - 1) {
  fail("written file must contain exactly one line ending in a newline");
}
if (writtenText.length > MAX_CHARS_INCLUDING_NEWLINE) {
  fail("written file exceeds the character gate");
}

console.log(
  `entry.txt written: ${writtenText.length} characters including newline (gate: 1-${MAX_CHARS_INCLUDING_NEWLINE})`,
);
console.log(LINE);
