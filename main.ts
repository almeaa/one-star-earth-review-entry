import { mkdir, writeFile } from "node:fs/promises";
import { entry } from "./line.ts";

const outputDirectory = "/output";

await mkdir(outputDirectory, { recursive: true });
await writeFile(`${outputDirectory}/entry.txt`, entry, { encoding: "utf8" });
