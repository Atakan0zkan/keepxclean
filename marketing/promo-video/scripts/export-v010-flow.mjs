// Renders bilingual (ZH + EN) KeepXClean v0.10.0 Quick Peek "Fast Browsing Flow" MP4s (1080p, 23.5s) + posters.
// Usage:
//   node scripts/export-v010-flow.mjs       # renders both ZH and EN
//   node scripts/export-v010-flow.mjs zh    # renders ZH only
//   node scripts/export-v010-flow.mjs en    # renders EN only
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';

const OUT = 'out';
mkdirSync(OUT, { recursive: true });
const run = (cmd, args) => {
  console.log(`\n$ ${cmd} ${args.join(' ')}`);
  execFileSync(cmd, args, { stdio: 'inherit' });
};
const ff = (...args) => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

const arg = (process.argv[2] || 'all').toLowerCase();
const locales = arg === 'zh' ? ['zh'] : arg === 'en' ? ['en'] : ['zh', 'en'];

// 1. Synthesize clean 23.5s ambient + keycap/click audio
run('node', ['scripts/make-flow-audio-v010.mjs']);

const produced = [];

for (const locale of locales) {
  const compId = locale === 'zh' ? 'V010FlowZH' : 'V010FlowEN';
  const rawMaster = `${OUT}/master-v010-flow-${locale}.mp4`;
  const finalMp4 = `${OUT}/keepxclean-v010-quickpeek-flow-${locale}-1080p.mp4`;
  const poster = `${OUT}/keepxclean-v010-quickpeek-flow-${locale}-poster.jpg`;

  run('npx', ['remotion', 'render', 'src/index.tsx', compId, rawMaster, '--log=error']);

  // X/Twitter recommended: H.264 High, BT.709 limited-range yuv420p, 30fps, AAC 192k 44.1kHz, +faststart
  ff(
    '-i', rawMaster,
    '-vf', 'scale=1920:1080:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart',
    finalMp4,
  );
  // Crisp poster frame from Video Split-Theatre beat (t=1.6s)
  ff('-ss', '1.6', '-i', rawMaster, '-frames:v', '1', '-q:v', '2', poster);
  rmSync(rawMaster, { force: true });
  produced.push(finalMp4, poster);
}

console.log('\n--- v0.10.0 Fast Browsing Flow Export Summary ---');
for (const f of produced) {
  console.log(`${f.padEnd(56)} ${(statSync(f).size / 1024 / 1024).toFixed(2)} MB`);
}
