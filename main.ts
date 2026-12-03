// Entry program for the post-x bounty (Node 22, standard library only).
// Its only job: copy POST.json from the repository root into the output
// directory, where the house reads it and scores the X post it names.
// The post itself is the entry — the video, its views and its interactions
// on X decide the places. Nothing this program writes about the post is
// scored; the house overwrites /output/post.counts.json with its own
// reading of the post after these runs.
//
// Local check, the way the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Afterwards out/POST.json is byte for byte the repository's POST.json.
// The program is deterministic: two runs write the same bytes.

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`Could not copy POST.json from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
