// "One Stamp Short" — a snowman queues for hot coffee, loyalty card in twig.
// The program validates the bundled 1024x1024 PNG and writes it to the
// judge's output path, byte for byte.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = readFileSync(join(here, "asset.png"));

const signature = [137, 80, 78, 71, 13, 10, 26, 10];
for (let i = 0; i < signature.length; i++) {
  if (picture[i] !== signature[i]) throw new Error("asset.png is not a PNG");
}
const width = picture.readUInt32BE(16);
const height = picture.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`expected 1024x1024, got ${width}x${height}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", picture);

// Read it back: the queue only counts if the cup that arrives is the
// cup that was ordered — identical bytes, not a truncated pour.
const served = readFileSync("/output/entry.png");
if (!served.equals(picture)) throw new Error("output differs from asset.png");
const digest = createHash("sha256").update(served).digest("hex").slice(0, 16);
console.log(`entry.png written: ${width}x${height}, ${served.length} bytes, sha256:${digest}`);
