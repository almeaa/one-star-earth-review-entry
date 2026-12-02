import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { entry } from "./line.ts";

const mainPath = fileURLToPath(new URL("./main.ts", import.meta.url));

function runMain(cwd?: string) {
  const result = spawnSync(process.execPath, [mainPath], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, `main.ts failed: ${result.stderr}`);
}

runMain();
const firstBytes = await readFile("/output/entry.txt");
const firstHash = createHash("sha256").update(firstBytes).digest("hex");

runMain();
const secondBytes = await readFile("/output/entry.txt");
const secondHash = createHash("sha256").update(secondBytes).digest("hex");
assert.equal(secondHash, firstHash, "output is not idempotent");

runMain("/");
const bytes = await readFile("/output/entry.txt");
const actual = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
const characterCount = Array.from(actual).length;

assert.ok(characterCount >= 1 && characterCount <= 159, "invalid character count");
assert.ok(!/[\r\n]/.test(actual), "entry must be a single line");
assert.ok(actual.trim().length > 0, "entry must not be only whitespace");
assert.ok(!actual.endsWith("\n"), "entry must not end with a newline");
assert.equal(actual, entry, "output does not match entry constant");

console.log(`sha256: ${secondHash}`);
console.log(`PASS (${characterCount} characters)`);
