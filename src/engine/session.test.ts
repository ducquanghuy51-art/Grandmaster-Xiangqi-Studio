import test from 'node:test';
import assert from 'node:assert/strict';
import { readSession, type Session } from './session';
import { importPgn } from './fenPgn';
import { INITIAL_FEN } from './xiangqi';
import { TIME_CONTROL_PRESETS } from '../theme/themes';

const match: Session = {
  id: 'sample', startFen: INITIAL_FEN, history: [], viewIndex: 0,
  gameMode: 'ai', playerSide: 'r', difficulty: 'master',
  timeControl: TIME_CONTROL_PRESETS[4], redTimeMs: 40230, blackTimeMs: 62400,
  matchElapsedMs: 8000, activeEndgameId: null, flipped: true, manualEndStatus: null,
};

test('A saved game preserves both clocks, orientation and moves beyond the current ply', () => {
  const parsed = importPgn('1. P2-5 M8.7 2. M2.3 M2.3');
  assert.ok(parsed.ok);
  const saved = {...match, history: parsed.data.records, viewIndex: 1};
  assert.equal(saved.history.length, 4);
  assert.deepEqual(readSession(JSON.stringify(saved)), JSON.parse(JSON.stringify(saved)));
});

test('Invalid saves do not prevent launching a new match', () => {
  assert.equal(readSession('{'), null);
  for (const patch of [{viewIndex: -1}, {history:[{}]}, {redTimeMs:-5}, {startFen:'broken'}])
    assert.equal(readSession(JSON.stringify({...match,...patch})), null);
});
