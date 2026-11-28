// Fails when a tracked text file has broken encoding:
//  - "mojibake": UTF-8 text that was read as Windows-1252 and saved again, so an en dash
//    turns into three odd characters and accented letters into two
//  - a UTF-8 byte-order mark (BOM) at the start of the file
// Runs as part of `npm run check`, so it also runs in CI before every deploy.
//
// This file must stay pure ASCII: the characters it looks for are built from their code
// points below, so the check never matches its own source.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const EXTENSIONS = /\.(ts|js|mjs|svelte|css|html|json|md|yml|yaml)$/;
const BOM = 0xfeff;

const ch = (...codes) => String.fromCharCode(...codes);
// U+00E2 U+20AC starts every mangled typographic character (dashes, quotes, ellipsis).
const MANGLED_PUNCTUATION = ch(0xe2, 0x20ac);
// U+00C3 or U+00C2 followed by U+0080..U+00BF are the mangled forms of accented letters.
const MANGLED_LETTER = new RegExp(`[${ch(0xc3, 0xc2)}][${ch(0x80)}-${ch(0xbf)}]`);

const files = execSync('git ls-files --cached --others --exclude-standard', { encoding: 'utf8' })
  .split('\n')
  .filter((f) => EXTENSIONS.test(f));

const problems = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  if (text.charCodeAt(0) === BOM) problems.push(`${file}: starts with a UTF-8 BOM`);
  text.split('\n').forEach((line, i) => {
    if (line.includes(MANGLED_PUNCTUATION) || MANGLED_LETTER.test(line)) {
      problems.push(`${file}:${i + 1}: broken characters: ${line.trim().slice(0, 80)}`);
    }
  });
}

if (problems.length) {
  console.error(`Text encoding problems (save these files as UTF-8 without BOM):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`Text encoding OK (${files.length} files).`);
