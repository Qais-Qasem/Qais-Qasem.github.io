// node lock.mjs <private folder>  →  writes src/lock.json, the encrypted form of the section that opens with a code.
// The private folder holds how.mjs (the text) and codes.txt (one "code | name" per line). It is not in this repository.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { rich } from './src/page.mjs';

const dir = resolve(process.argv[2] || '');
const { text, html } = await import(pathToFileURL(join(dir, 'how.mjs')).href);
const codes = readFileSync(join(dir, 'codes.txt'), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  .map((l) => l.split('|')[0].toUpperCase().replace(/[^A-Z0-9]/g, ''));
const SLOTS = 24, ROUNDS = 600000;
// the encrypted text is public, so a short code could be guessed offline
if (!codes.length || codes.some((c) => c.length < 12)) throw new Error('every code needs at least 12 letters and digits');
if (new Set(codes).size !== codes.length) throw new Error('two people share one code');
if (codes.length > SLOTS) throw new Error(`at most ${SLOTS} codes`);

const { subtle } = crypto, rnd = (n) => crypto.getRandomValues(new Uint8Array(n));
const b64 = (u) => Buffer.from(u).toString('base64');
const seal = async (key, data) => { const iv = rnd(12); return Buffer.concat([iv, new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, data))]); };

const salt = rnd(16), main = rnd(32), slots = [];
for (const c of codes) {
  const base = await subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveKey']);
  const own = await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  slots.push(b64(await seal(own, main)));
}
// spare slots hold noise, so nobody can count the codes
while (slots.length < SLOTS) slots.push(b64(rnd(60)));
slots.sort();
const t = Object.fromEntries(Object.entries(text).map(([k, [ar, en]]) => [k, [rich(ar, 'ar'), rich(en, 'en')]]));
const body = await seal(await subtle.importKey('raw', main, 'AES-GCM', false, ['encrypt']), new TextEncoder().encode(JSON.stringify({ t, html })));
writeFileSync(new URL('./src/lock.json', import.meta.url), JSON.stringify({ r: ROUNDS, s: b64(salt), k: slots, d: b64(body) }));
console.log('locked with', codes.length, 'codes');
