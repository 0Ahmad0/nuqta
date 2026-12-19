// Cuts the three faces down to the characters this site can show: the Arabic letters,
// harakat, digits and punctuation, plus printable ASCII. GSUB/GPOS survive, so Arabic
// joining and mark placement stay intact. Run after changing fonts: `npm run fonts`.
// shortcut: a fixed character set, not one read from content; extend RANGES if a new script appears.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import subsetFont from 'subset-font';

const RANGES = [
  [0x20, 0x7e],     // ASCII: tech names, numbers, URLs
  [0xa0, 0xa0], [0xab, 0xab], [0xbb, 0xbb], [0xa9, 0xa9], // nbsp « » ©
  [0x60c, 0x60c], [0x61b, 0x61b], [0x61f, 0x61f], // ، ؛ ؟
  [0x621, 0x64a],   // Arabic letters
  [0x64b, 0x652],   // harakat
  [0x660, 0x66e],   // Arabic-Indic digits, ٪ ٫ ٬, dotless beh (the wordmark)
  [0x670, 0x670], [0x640, 0x640], // superscript alef, tatweel
  [0x2013, 0x2014], [0x2018, 0x201d], [0x2026, 0x2026], // dashes, quotes, ellipsis
];
const text = RANGES.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i))).join('');

const src = (pkg, file) => new URL(`../node_modules/@fontsource/${pkg}/files/${file}`, import.meta.url);
const jobs = [
  ['naskh-500', src('noto-naskh-arabic', 'noto-naskh-arabic-arabic-500-normal.woff2'), src('noto-naskh-arabic', 'noto-naskh-arabic-latin-500-normal.woff2')],
  ['plex-400', src('ibm-plex-sans-arabic', 'ibm-plex-sans-arabic-arabic-400-normal.woff2'), src('ibm-plex-sans-arabic', 'ibm-plex-sans-arabic-latin-400-normal.woff2')],
  ['plex-500', src('ibm-plex-sans-arabic', 'ibm-plex-sans-arabic-arabic-500-normal.woff2'), src('ibm-plex-sans-arabic', 'ibm-plex-sans-arabic-latin-500-normal.woff2')],
];

const out = new URL('../src/assets/fonts/', import.meta.url);
await mkdir(out, { recursive: true });
for (const [name, arabic, latin] of jobs) {
  // fontsource splits each face by script; subset both halves and keep them as two files
  // so unicode-range lets a page skip the Latin half when it has no Latin text.
  for (const [part, file, filter] of [['ar', arabic, (c) => c.codePointAt(0) >= 0x600 || '،؛؟«»'.includes(c)], ['la', latin, (c) => c.codePointAt(0) < 0x600]]) {
    const chars = [...text].filter(filter).join('');
    const buf = await subsetFont(await readFile(file), chars, { targetFormat: 'woff2' });
    await writeFile(new URL(`${name}-${part}.woff2`, out), buf);
    console.log(`${name}-${part}.woff2`, (buf.length / 1024).toFixed(1), 'KiB');
  }
}
