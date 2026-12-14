// The Funniest One-Line Excuse Your Alarm Clock Gave for Not Waking You
// Zero-dependency entry: writes one funny line to entry.txt in the output dir.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Step 1: The line itself, in the alarm clock's own voice.
// The twist: after being thrown across the room for doing its job at 7,
// the clock frames silence as self-preservation — its job security
// versus yours. Short, first-read funny, unmistakably the clock talking.
const LINE =
  "I didn't ring at 7 because last time you threw me across the room — I chose my job security over yours.";

// Step 2: Validate the contest gate locally before writing anything:
// one single line, English text, 1..200 characters, not only whitespace.
// Failing loudly here beats silently submitting an invalid entry.
function validate(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    throw new Error("entry must not be empty or only whitespace");
  }
  if (trimmed.length > 200) {
    throw new Error(`entry is ${trimmed.length} chars, over the 200 limit`);
  }
}

// Step 3: Resolve the output directory the way the grader expects.
// MAKEFUN_OUTPUT_DIR wins when set (the grader mounts it writable while
// the entry directory itself may be read-only); locally we fall back to
// an output/ folder next to this file so a plain `node main.ts` works.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

// Step 4: Prepare the output directory safely. mkdir recursive creates it
// if needed and is a no-op if it already exists; we never delete or chmod
// the directory itself, because the grader owns that mount.
function prepare(dir: string): void {
  mkdirSync(dir, { recursive: true });
}

// Step 5: Write entry.txt with exactly the one line plus a trailing
// newline, then chmod 0644 so the scorer can read it no matter which
// user the program ran as. Re-running overwrites with identical bytes,
// so repeated grader runs are deterministic.
function writeEntry(dir: string, line: string): string {
  const path = join(dir, "entry.txt");
  writeFileSync(path, line.trim() + "\n", "utf8");
  chmodSync(path, 0o644);
  return path;
}

// Step 6: Wire it together and report what was written, including the
// character count, so a human running this locally can sanity-check
// the gate (single line, at most 200 chars) at a glance.
function main(): void {
  validate(LINE);
  const dir = outputDir();
  prepare(dir);
  const path = writeEntry(dir, LINE);
  console.log(`wrote ${path} (${LINE.trim().length} chars): ${LINE.trim()}`);
}

main();
