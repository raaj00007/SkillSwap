import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_ROLL_NUMBER, MAX_ROLL_NUMBER_LENGTH } from '../src/constants/skillswap';
import { createSeedState } from '../src/data/seedData';
import { bookSlot, getMemberBalance } from '../src/engine/skillSwapEngine';
import { buildLedgerCsvContent } from '../src/utils/formatters';
import { escapeCsvCell, sanitizeRollNumber, sanitizeText } from '../src/utils/sanitize';
import { isValidPersistedState, loadState, loadTheme, saveState, saveTheme } from '../src/utils/storage';

function installMockStorage(initialEntries: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initialEntries));
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  return store;
}

test('sanitization utilities strip control characters and enforce bounds', () => {
  assert.equal(sanitizeText('  Hello\u0000\u0007 World  ', 50), 'Hello World');
  assert.equal(sanitizeText('abcdef', 4), 'abcd');
  assert.equal(sanitizeRollNumber('  \u0000  ', DEFAULT_ROLL_NUMBER), DEFAULT_ROLL_NUMBER);
  assert.equal(
    sanitizeRollNumber('x'.repeat(MAX_ROLL_NUMBER_LENGTH + 15)).length,
    MAX_ROLL_NUMBER_LENGTH
  );
});

test('escapeCsvCell and buildLedgerCsvContent neutralize spreadsheet formula injection', () => {
  assert.equal(escapeCsvCell('=CMD|\' /C calc\'!A0'), "'=CMD|' /C calc'!A0");
  assert.equal(escapeCsvCell('+1+1'), "'+1+1");
  assert.equal(escapeCsvCell('-2+3'), "'-2+3");
  assert.equal(escapeCsvCell('@SUM(1,2)'), '"\\\'@SUM(1,2)"'.replace('\\', ''));
  assert.equal(escapeCsvCell('\t=1'), "'=1");
  assert.equal(escapeCsvCell(-3), '-3');
  assert.equal(escapeCsvCell(12), '12');

  const csv = buildLedgerCsvContent('Alex Rivera', 10, 7, [
    {
      id: 'LED-1',
      memberId: 'm1',
      type: 'booking',
      amount: -3,
      date: new Date().toISOString(),
      sessionId: 'BK-2001',
      skillTitle: '=HYPERLINK("https://evil.example","Click")',
      note: '+malicious formula',
    },
  ]);

  assert.match(csv, /"'=HYPERLINK\(""https:\/\/evil\.example"",""Click""\)"/);
  assert.match(csv, /'\+malicious formula/);
  assert.match(csv, /,-3\n/);
});

test('storage persists state across simulated page refreshes and rejects tampered/corrupted payloads', () => {
  installMockStorage();

  // Save mutated booking state and reload
  const seed = createSeedState();
  const booked = bookSlot(seed, 'm1', 'off-8', 'slot-801');
  assert.equal(booked.ok, true);
  saveState(booked.state);

  const reloaded = loadState();
  assert.equal(getMemberBalance(reloaded, 'm1'), 5);
  assert.equal(reloaded.bookings.length, seed.bookings.length + 1);
  assert.equal(reloaded.rollNumber, DEFAULT_ROLL_NUMBER);

  // Legacy placeholder roll number migrates automatically to DEFAULT_ROLL_NUMBER
  saveState({ ...booked.state, rollNumber: 'SOT26-PWIOI' });
  const migrated = loadState();
  assert.equal(migrated.rollNumber, DEFAULT_ROLL_NUMBER);

  // Tampered balance / ledger mismatch is rejected and safely reset to valid seed state
  const tampered = {
    ...seed,
    members: seed.members.map((m) =>
      m.id === 'm1' ? { ...m, startingCredits: -50 } : m
    ),
  };
  assert.equal(isValidPersistedState(tampered), false);
  saveState(tampered);
  const recovered = loadState();
  assert.equal(getMemberBalance(recovered, 'm1'), 10);

  // Fresh seed enters app directly
  assert.equal(seed.enteredApp, true);

  // Legacy v2 state migrates cleanly to v3 and enters app directly
  installMockStorage({
    skillswap_state_v2: JSON.stringify({ ...seed, enteredApp: false }),
  });
  const migratedFromV2 = loadState();
  assert.equal(migratedFromV2.enteredApp, true);

  // Corrupted JSON falls back cleanly
  installMockStorage({ skillswap_state_v3: '{not-valid-json' });
  const fromCorrupt = loadState();
  assert.equal(fromCorrupt.members.length, seed.members.length);
  assert.equal(fromCorrupt.rollNumber, DEFAULT_ROLL_NUMBER);
  assert.equal(fromCorrupt.enteredApp, true);
});

test('theme defaults to dark and persists explicit light/dark preference', () => {
  installMockStorage();
  assert.equal(loadTheme(), 'dark');

  saveTheme('light');
  assert.equal(loadTheme(), 'light');

  saveTheme('dark');
  assert.equal(loadTheme(), 'dark');
});
