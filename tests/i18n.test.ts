import { describe, expect, it } from 'vitest';
import { dictionaries, localePath, locales } from '../src/i18n';
import { denied, expectations, gates, layers, rules } from '../src/data/excerpts';

/** Every path in the dictionary, arrays included, so a missing translation cannot hide. */
function paths(value: unknown, prefix = ''): string[] {
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => paths(child, `${prefix}/${key}`));
  }
  return [prefix];
}

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe.each(locales)('dictionary %s', (locale) => {
  const dict = dictionaries[locale];

  it('has exactly the same shape as English', () => {
    expect(paths(dict)).toEqual(paths(dictionaries.en));
  });

  it('has no empty text', () => {
    expect(strings(dict).filter((s) => !s.trim())).toEqual([]);
  });

  it('never publishes a phone number', () => {
    const all = strings(dict).join('\n');
    expect(all).not.toMatch(/\+\d{2}|\b\d{3}[ .-]?\d{3}[ .-]?\d{3}\b/);
  });

  it('has one label per gate and per eval', () => {
    expect(dict.sheets.gates.results).toHaveLength(gates.length);
    expect(dict.sheets.evals.items).toHaveLength(expectations.length);
  });
});

it('French punctuation never starts a line', () => {
  expect(strings(dictionaries.fr).filter((s) => / [:;!?]/.test(s))).toEqual([]);
});

it('the excerpts add up to what the copy claims', () => {
  expect(rules).toHaveLength(10);
  expect(expectations.reduce((a, b) => a + b, 0)).toBe(60);
  expect(expectations).toHaveLength(6);
  expect(layers).toHaveLength(5);
  expect(denied).toHaveLength(3);
});

it('English lives at the root', () => {
  expect(locales.map(localePath)).toEqual(['/', '/es/', '/fr/']);
});
