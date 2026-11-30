import { RAW_DECKS, loadCatalog } from '@/content/load';
import { validateDecks } from '@/content/validate';
import type { RawDeck } from '@/content/types';

const sample = (overrides?: Partial<RawDeck['cards'][number]>): RawDeck => ({
  id: 'sample',
  name: 'Sample',
  cards: [
    {
      target: 'Kettle',
      difficulty: 'easy',
      forbidden: ['boil', 'spout', 'hob', 'steam', 'whistle'],
      ...overrides,
    },
  ],
});

describe('bundled decks', () => {
  it('passes the content rules', () => {
    const result = validateDecks(RAW_DECKS);
    expect(result.issues).toEqual([]);
    expect(result.decks.length).toBeGreaterThanOrEqual(10);
    expect(result.cards.length).toBeGreaterThanOrEqual(600);
    expect(result.decks.every((deck) => deck.cards.length >= 40)).toBe(true);
  });

  it('loads stable ids', () => {
    const catalog = loadCatalog();
    expect(catalog.byId.size).toBe(catalog.cards.length);
    expect(catalog.cards[0]?.id).toMatch(/^.+-\d+$/);
  });
});

describe('content rules', () => {
  it('rejects a forbidden word that contains the target', () => {
    const result = validateDecks([
      sample({ forbidden: ['kettles', 'spout', 'hob', 'steam', 'whistle'] }),
    ]);
    expect(result.issues.some((issue) => issue.message.includes('overlaps'))).toBe(true);
  });

  it('rejects a target that contains a forbidden word', () => {
    const result = validateDecks([
      sample({ target: 'Teacup', forbidden: ['tea', 'saucer', 'hot', 'sip', 'china'] }),
    ]);
    expect(result.issues.some((issue) => issue.message.includes('overlaps'))).toBe(true);
  });

  it('rejects the wrong number of forbidden words, blanks, length and difficulty', () => {
    const result = validateDecks([
      sample({ forbidden: ['only', 'four', 'words', 'here'] }),
      {
        id: 'other',
        name: 'Other',
        cards: [
          { target: '   ', difficulty: 'easy', forbidden: ['a', 'b', 'c', 'd', 'e'] },
          {
            target: 'This target is definitely longer than thirty',
            difficulty: 'odd',
            forbidden: ['one', 'two', 'three', 'four', 'five'],
          },
        ],
      },
    ]);
    const messages = result.issues.map((issue) => issue.message).join('\n');
    expect(messages).toContain('exactly 5');
    expect(messages).toContain('empty');
    expect(messages).toContain('longer than 30');
    expect(messages).toContain('Difficulty');
  });

  it('treats accent and case variants as the same target', () => {
    const result = validateDecks([
      sample({ target: 'Café' }),
      {
        id: 'second',
        name: 'Second',
        cards: [{ target: 'cafe', difficulty: 'hard', forbidden: ['cup', 'milk', 'table', 'spoon', 'hot'] }],
      },
    ]);
    expect(result.issues.some((issue) => issue.message.includes('Duplicate target'))).toBe(true);
  });

  it('rejects a blocked term', () => {
    const result = validateDecks([sample({ target: 'Hell' })]);
    expect(result.issues.some((issue) => issue.message.includes('blocklist'))).toBe(true);
  });
});
