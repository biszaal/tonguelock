import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { animals } from './authored/animals.mjs';
import { actions } from './authored/actions.mjs';
import { everyday } from './authored/everyday.mjs';
import { feelings } from './authored/feelings.mjs';
import { food } from './authored/food.mjs';
import { holidays } from './authored/holidays.mjs';
import { home } from './authored/home.mjs';
import { jobs } from './authored/jobs.mjs';
import { nature } from './authored/nature.mjs';
import { science } from './authored/science.mjs';
import { sports } from './authored/sports.mjs';
import { world } from './authored/world.mjs';

const decks = [everyday, food, animals, world, jobs, sports, home, nature, actions, feelings, science, holidays];

function compact(value) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .trim();
}

const issues = [];
const seen = new Map();

for (const deck of decks) {
  if (deck.cards.length < 40) issues.push(`${deck.id}: only ${deck.cards.length} cards`);
  deck.cards.forEach((card, index) => {
    const target = card.target.trim();
    const key = compact(target);
    if (seen.has(key)) issues.push(`${deck.id} #${index + 1} ${target}: duplicate of ${seen.get(key)}`);
    else seen.set(key, `${deck.id} ${target}`);
    if (!target || [...target].length > 30) issues.push(`${deck.id}: bad target ${target}`);
    if (!['easy', 'medium', 'hard'].includes(card.difficulty)) issues.push(`${deck.id}: bad difficulty ${target}`);
    if (!Array.isArray(card.forbidden) || card.forbidden.length !== 5) {
      issues.push(`${deck.id}: ${target} forbidden count`);
    }
    const local = new Set();
    for (const word of card.forbidden ?? []) {
      const right = compact(word);
      if (!word.trim() || [...word.trim()].length > 30) issues.push(`${deck.id}: ${target} bad word ${word}`);
      if (!right || key.includes(right) || right.includes(key)) {
        issues.push(`${deck.id}: "${word}" overlaps "${target}"`);
      }
      if (local.has(right)) issues.push(`${deck.id}: ${target} repeats ${word}`);
      local.add(right);
    }
  });
}

const total = decks.reduce((sum, deck) => sum + deck.cards.length, 0);
if (decks.length < 10) issues.push('not enough decks');
if (total < 600) issues.push(`only ${total} cards`);

if (issues.length) {
  console.error(issues.join('\n'));
  console.error(`\n${issues.length} issues, ${total} cards`);
  process.exit(1);
}

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src/content/decks');
mkdirSync(outDir, { recursive: true });

for (const deck of decks) {
  const json = {
    id: deck.id,
    name: deck.name,
    cards: deck.cards.map((card) => ({
      target: card.target.trim(),
      difficulty: card.difficulty,
      forbidden: card.forbidden.map((word) => word.trim()),
    })),
  };
  writeFileSync(join(outDir, `${deck.id}.json`), `${JSON.stringify(json, null, 2)}\n`);
}

console.log(`Wrote ${decks.length} decks, ${total} cards`);
