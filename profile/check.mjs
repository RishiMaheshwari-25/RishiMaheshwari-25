// Checks that every card parses as SVG and follows GitHub's image rules.
import { readdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const dir = new URL('cards/', import.meta.url);
const files = (await readdir(dir)).filter((f) => f.endsWith('.svg'));
let failed = 0;
for (const file of files) {
  const svg = await readFile(new URL(file, dir));
  const text = svg.toString();
  const problems = [];
  try {
    await sharp(svg).raw().toBuffer(); // a strict XML parse: malformed SVG throws
  } catch (error) {
    problems.push(error.message);
  }
  if (/<script|<foreignObject|\son\w+=|:hover/i.test(text)) problems.push('scripting or hover');
  if (/(href=|url\()["']?(?!data:|#)[a-z]*:?\/\//i.test(text)) problems.push('outside file');
  if (!text.includes('prefers-reduced-motion')) problems.push('no reduced-motion rule');
  if (problems.length) failed++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${file} ${(svg.length / 1024).toFixed(0)} KB ${problems.join('; ')}`);
}
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
for (const [, path] of readme.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
  if (!files.includes(path.split('?')[0].split('/').pop())) {
    failed++;
    console.log(`FAIL README points to a missing file: ${path}`);
  }
}
console.log(`${files.length} cards checked, ${failed} problems.`);
process.exit(failed ? 1 : 0);
