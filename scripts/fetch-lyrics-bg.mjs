#!/usr/bin/env node
/**
 * fetch-lyrics-bg.mjs — download a no-copyright YouTube video into the web
 * app's public folder as the looping lyrics background (lyrics-bg.mp4).
 *
 * Uses the standalone yt-dlp binary (downloaded once from the official GitHub
 * release) so no Python/ffmpeg/npm package is required. The video is claimed
 * "no copyright" by its uploader — please confirm the channel's stated license
 * before using it in production.
 *
 * Usage (from the workspace root or apps/web):
 *   pnpm --filter @swaha/web fetch:lyrics-bg              # default URL below
 *   SWAHA_LYRICS_URL="{VIDEO_URL}" pnpm --filter @swaha/web fetch:lyrics-bg
 *
 * Output:
 *   apps/web/public/lyrics-bg.mp4  (overwritten each run — re-run to refresh)
 */

import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileP = promisify(execFile);
const DEFAULT_URL = 'https://youtu.be/BqmNgxKp5zU?si=qsRqmlcO1t3J3bKT';
const url = process.env.SWAHA_LYRICS_URL || DEFAULT_URL;

// yt-dlp standalone binary — fetched once from the official GitHub release.
const YTDLP_VERSION = '2026.08.19'; // tag — bump to a newer release if needed
const BIN_DIR = fileURLToPath(new URL('.', import.meta.url)); // .../scripts/
const BIN_NAME = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
const YTDLP_BIN = join(BIN_DIR, BIN_NAME);
const YTDLP_URL = `https://github.com/yt-dlp/yt-dlp/releases/download/${YTDLP_VERSION}/${BIN_NAME}`;

// Path to the web app's public dir: scripts/../apps/web/public.
const workspaceRoot = join(BIN_DIR, '..');
const outDir = join(workspaceRoot, 'apps', 'web', 'public');
const outFile = join(outDir, 'lyrics-bg.mp4');

async function ensureYtdlp() {
  if (existsSync(YTDLP_BIN)) return;
  console.log(`Fetching yt-dlp binary (${YTDLP_VERSION})…`);
  const res = await fetch(YTDLP_URL);
  if (!res.ok) {
    throw new Error(
      `Could not download yt-dlp from GitHub: HTTP ${res.status} ${res.statusText}`,
    );
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(YTDLP_BIN, buf, { mode: 0o755 });
  console.log(`Saved yt-dlp to ${YTDLP_BIN}`);
}

async function main() {
  console.log(`Downloading: ${url}`);
  console.log(`Output:      ${outFile}`);

  await ensureYtdlp();

  // -f mp4: request a single progressive mp4 (no ffmpeg merge needed).
  // The android player client bypasses YouTube's forced SABR streaming that
  // can drop the direct mp4 URL (see yt-dlp#12482).
  const args = [
    '--extractor-args', 'youtube:player_client=default,android',
    '-f', 'mp4/bestvideo*+bestaudio/best',
    '--merge-output-format', 'mp4',
    '--no-progress',
    '--newline',
    '-o', outFile,
    url,
  ];

  try {
    const { stdout, stderr } = await execFileP(
      YTDLP_BIN,
      args,
      { maxBuffer: 50 * 1024 * 1024 },
    );
    console.log(stdout);
    if (stderr) console.error(stderr);
  } catch (err) {
    const msg = err && err.stderr ? String(err.stderr) : err && err.message;
    console.error('Download failed:', msg);
    process.exit(1);
  }

  if (!existsSync(outFile)) {
    console.error(`Expected output not found: ${outFile}`);
    process.exit(1);
  }
  const fs = await import('node:fs/promises');
  const size = (await fs.stat(outFile)).size;
  console.log(`Done. Wrote ${outFile} (${(size / (1024 * 1024)).toFixed(1)} MB).`);
  console.log('The Lyrics mini-screen will now use this as its looping background.');
}

main().catch((e) => {
  console.error('Fatal:', e && e.message ? e.message : e);
  process.exit(1);
});