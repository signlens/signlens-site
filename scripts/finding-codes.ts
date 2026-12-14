// Copies the engine's list of finding codes into reference/finding-codes.json,
// with the engine commit it was copied at. The engine generates the list
// (`docs/finding-codes.json`, checked by its own build), so the copy is
// taken from a clean checkout and never edited here.
//
//   npm run finding-codes -- /path/to/the/engine
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FINDING_CODES_SCHEMA, readFindingCodes } from '../src/codes.ts';

const engine = process.argv[2];
if (!engine) throw new Error('give the path of the engine checkout');
const git = (...args: string[]): string => execFileSync('git', ['-C', engine, ...args], { encoding: 'utf8' }).trim();
if (git('status', '--porcelain', '--', 'docs/finding-codes.json') !== '')
    throw new Error('docs/finding-codes.json is changed in that checkout');
const commit = git('rev-parse', '--short=8', 'HEAD');
const document = JSON.parse(readFileSync(join(engine, 'docs/finding-codes.json'), 'utf8')) as unknown;
const copied = new Date().toISOString().slice(0, 10);
const copy = { copied, engine: commit, document };
const codes = readFindingCodes(copy).codes;
writeFileSync(new URL('../reference/finding-codes.json', import.meta.url), `${JSON.stringify(copy, null, 2)}\n`);
console.log(`${FINDING_CODES_SCHEMA}: ${codes.length} codes at engine ${commit}`);
