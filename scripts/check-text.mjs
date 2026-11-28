// Fails when a source file has broken text encoding:
//  - "mojibake": UTF-8 text that was read as Windows-1252 and saved again ("–" → "â€“", "é" → "Ã©")
//  - a UTF-8 byte-order mark (BOM) at the start of the file
// Runs as part of `npm run check`, so it also runs in CI before every deploy.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const EXTENSIONS = /\.(ts|js|mjs|svelte|css|html|json|md|yml|yaml)$/;
// "â€" (U+00E2 U+20AC) starts every mangled typographic character; "Ã" / "Â" followed by a
// character from U+0080–U+00BF are the mangled forms of accented letters and symbols.
const MOJIBAKE = /â€|[ÃÂ][\u0080-¿]/;

const files = execSync('git ls-files', { encoding: 'utf8' })
  .split('\n')
  .filter((f) => EXTENSIONS.test(f));

const problems = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  if (text.charCodeAt(0) === 0xfeff) problems.push(`${file}: starts with a UTF-8 BOM`);
  text.split('\n').forEach((line, i) => {
    if (MOJIBAKE.test(line)) problems.push(`${file}:${i + 1}: broken characters: ${line.trim().slice(0, 80)}`);
  });
}

if (problems.length) {
  console.error(`Text encoding problems (save these files as UTF-8 without BOM):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`Text encoding OK (${files.length} files).`);
