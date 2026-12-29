// The editor's modifiers (change editor-modifiers): which apply at each level,
// and what adding and removing one does to the draft.
import { describe, expect, it } from 'vitest';
import {
  BlockDraft,
  ContinuousDraft,
  EmomDraft,
  PartDraft,
  RoundsPart,
  draftToStoredBlock,
  emptyDraft,
  emptyLine,
  validateDraft,
} from '@/components/editor/draft';
import {
  addBlockModifier,
  addLineModifier,
  addPartModifier,
  blockModifierOn,
  blockModifiers,
  blockRestWindow,
  lineModifierOn,
  lineModifierValue,
  lineModifiers,
  partModifierOn,
  partModifierValue,
  partModifiers,
  removeBlockModifier,
  removeLineModifier,
  removePartModifier,
  setBlockModifierValue,
  setBlockRestWindow,
  setLineModifierValue,
  setPartModifierValue,
} from '@/components/editor/modifiers';

const ex = (id: string) => ({ id, name: id.toUpperCase() });
const block = (template: Parameters<typeof emptyDraft>[0]): BlockDraft => ({ draft: emptyDraft(template, 'X') });
const roundsPart = (rounds: string): RoundsPart => ({ ...((emptyDraft('forTime') as ContinuousDraft).parts[0] as RoundsPart), rounds });
/** The stored lines of an EMOM block's first interval. */
const firstInterval = (draft: EmomDraft) => {
  const stored = draftToStoredBlock(draft);
  if (!('intervals' in stored)) throw new Error('not an interval block');
  return stored.intervals[0];
};
const emomRow = (id: string, reps: string, extra: object = {}) => ({ ...emptyLine(), exercise: ex(id), reps, ...extra });

describe('block modifiers', () => {
  it('an EMOM block offers WORK and STOP, no TIME CAP', () => {
    expect(blockModifiers(block('emom'), { restAfter: false })).toEqual(['work', 'stopOnMiss']);
  });

  it('a block of ROUNDS parts offers TIME CAP, a block ending in AMRAP none; both offer REST AT', () => {
    expect(blockModifiers(block('forTime'), { restAfter: false })).toEqual(['timeCap', 'restWindow']);
    expect(blockModifiers(block('buyInAmrap'), { restAfter: false })).toEqual(['restWindow']);
    expect(blockModifiers(block('amrap'), { restAfter: false })).toEqual(['restWindow']);
  });

  it('REST AFTER is offered only when asked for', () => {
    expect(blockModifiers(block('forTime'), { restAfter: true })).toEqual(['timeCap', 'restWindow', 'restAfter']);
    expect(blockModifiers(block('emom'), { restAfter: true })).toEqual(['work', 'stopOnMiss', 'restAfter']);
  });

  it('starts off, adds empty, takes a value and removes', () => {
    const b = block('forTime');
    expect(blockModifierOn(b, 'timeCap')).toBe(false);
    const added = addBlockModifier(b, 'timeCap');
    expect(blockModifierOn(added, 'timeCap')).toBe(true);
    expect((added.draft as ContinuousDraft).minutes).toBe('');
    const set = setBlockModifierValue(added, 'timeCap', '10');
    expect((set.draft as ContinuousDraft).minutes).toBe('10');
    const removed = removeBlockModifier(set, 'timeCap');
    expect(blockModifierOn(removed, 'timeCap')).toBe(false);
    expect('minutes' in removed.draft).toBe(false);
  });

  it('STOP is on while shown, REST AFTER lives on the block', () => {
    const stop = addBlockModifier(block('emom'), 'stopOnMiss');
    expect((stop.draft as EmomDraft).stopOnMiss).toBe(true);
    expect((removeBlockModifier(stop, 'stopOnMiss').draft as EmomDraft).stopOnMiss).toBe(false);
    const rest = setBlockModifierValue(addBlockModifier(block('forTime'), 'restAfter'), 'restAfter', '120');
    expect(rest.restAfter).toBe('120');
    expect('restAfter' in removeBlockModifier(rest, 'restAfter')).toBe(false);
  });

  it('the EVERY + BUY-IN + MAX template starts with WORK on', () => {
    expect(blockModifierOn(block('everyBuyInMax'), 'work')).toBe(true);
    expect(blockModifierOn(block('emom'), 'work')).toBe(false);
  });
});

describe('REST AT (change rest-window)', () => {
  it('is offered on FOR TIME and AMRAP blocks, not on an EMOM', () => {
    expect(blockModifiers(block('forTime'), { restAfter: false })).toContain('restWindow');
    expect(blockModifiers(block('amrap'), { restAfter: false })).toContain('restWindow');
    expect(blockModifiers(block('emom'), { restAfter: false })).not.toContain('restWindow');
  });

  it('adds empty, takes its two fields and removes', () => {
    const added = addBlockModifier(block('amrap'), 'restWindow');
    expect(blockModifierOn(added, 'restWindow')).toBe(true);
    expect(blockRestWindow(added)).toEqual({ at: '', seconds: '' });
    const set = setBlockRestWindow(added, { at: '6', seconds: '60' });
    expect(blockRestWindow(set)).toEqual({ at: '6', seconds: '60' });
    // Adding again keeps what was typed.
    expect(blockRestWindow(addBlockModifier(set, 'restWindow'))).toEqual({ at: '6', seconds: '60' });
    const removed = removeBlockModifier(set, 'restWindow');
    expect(blockModifierOn(removed, 'restWindow')).toBe(false);
    expect('restWindow' in removed.draft).toBe(false);
  });
});

describe('part modifiers', () => {
  it('REST BETWEEN ROUNDS is offered from 2 rounds, or while on', () => {
    expect(partModifiers(roundsPart('1'))).toEqual([]);
    expect(partModifiers(roundsPart(''))).toEqual([]);
    expect(partModifiers(roundsPart('2'))).toEqual(['restBetweenRounds']);
    expect(partModifiers({ ...roundsPart('1'), rest: '60' })).toEqual(['restBetweenRounds']);
  });

  it('an AMRAP part always offers REST BETWEEN ROUNDS (change amrap-round-rest)', () => {
    const amrap = { kind: 'amrap' as const, rows: [] };
    expect(partModifiers(amrap)).toEqual(['restBetweenRounds']);
    const added = addPartModifier(amrap, 'restBetweenRounds');
    expect(partModifierOn(added, 'restBetweenRounds')).toBe(true);
    expect(partModifierValue(setPartModifierValue(added, 'restBetweenRounds', '30'), 'restBetweenRounds')).toBe('30');
    expect('rest' in removePartModifier(added, 'restBetweenRounds')).toBe(false);
  });

  it('a one-block AMRAP offers the rest and no TIME CAP', () => {
    const amrap = block('amrap').draft as ContinuousDraft;
    expect(blockModifiers(block('amrap'), { restAfter: false })).toEqual(['restWindow']);
    expect(partModifiers(amrap.parts[0])).toEqual(['restBetweenRounds']);
  });

  it('adds empty, takes a value, removes', () => {
    const added = addPartModifier(roundsPart('5'), 'restBetweenRounds');
    expect(partModifierOn(added, 'restBetweenRounds')).toBe(true);
    expect(setPartModifierValue(added, 'restBetweenRounds', '60')).toMatchObject({ rest: '60' });
    expect('rest' in removePartModifier(added, 'restBetweenRounds')).toBe(false);
  });

  it('an added but empty rest saves as none', () => {
    const draft: ContinuousDraft = {
      ...(emptyDraft('forTime', 'X') as ContinuousDraft),
      parts: [{ ...addPartModifier(roundsPart('5'), 'restBetweenRounds'), rows: [{ ...emptyLine(), exercise: ex('burpees'), reps: ['10'] }] } as RoundsPart],
    };
    expect(validateDraft(draft)).toEqual({});
    const stored = draftToStoredBlock(draft);
    expect('structures' in stored && 'restSeconds' in stored.structures[0]).toBe(false);
  });
});

describe('line modifiers', () => {
  const interval: EmomDraft = {
    ...(emptyDraft('emom', 'X') as EmomDraft),
    intervals: '10',
    slots: [[emomRow('burpees', '8'), emomRow('power-snatches', '5')], [emomRow('air-squats', '10')]],
  };

  it('a ROUNDS line with "same reps" off, or of 1 round, offers EACH REP and LOAD only', () => {
    const row = { ...emptyLine(), exercise: ex('thrusters'), reps: ['21', '15', '9'] };
    expect(lineModifiers({ ...roundsPart('3'), sameReps: false, rows: [row] }, 0)).toEqual(['eachRep', 'load']);
    expect(lineModifiers({ ...roundsPart('1'), sameReps: true, rows: [row] }, 0)).toEqual(['eachRep', 'load']);
  });

  it('+/ROUND on AMRAP lines and ROUNDS lines with "same reps" (change round-ladders)', () => {
    const rounds: RoundsPart = { ...roundsPart('10'), sameReps: true, rows: [{ ...emptyLine(), exercise: ex('burpees'), reps: ['10'] }] };
    expect(lineModifiers(rounds, 0)).toEqual(['eachRep', 'load', 'increment']);
    const amrap: PartDraft = { kind: 'amrap', rows: [{ ...emptyLine(), exercise: ex('burpees'), reps: '1' }] };
    expect(lineModifiers(amrap, 0)).toEqual(['eachRep', 'load', 'increment']);
    // A step kept on a part brought down to 1 round stays offered, so it can be removed (and is flagged).
    const kept = setLineModifierValue({ ...rounds, rounds: '1' }, 0, 'increment', '-1');
    expect(lineModifiers(kept, 0)).toEqual(['eachRep', 'load', 'increment']);
    expect(lineModifierOn(kept, 0, 'increment')).toBe(true);
    expect(lineModifierValue(kept, 0, 'increment')).toBe('-1');
    expect(lineModifierOn(removeLineModifier(kept, 0, 'increment'), 0, 'increment')).toBe(false);
  });

  it('+/ROUND only on non-MAX EMOM lines, MAX only on an interval\'s last line', () => {
    expect(lineModifiers(interval, 0)).toEqual(['eachRep', 'load', 'increment']);
    expect(lineModifiers(interval, 1)).toEqual(['eachRep', 'load', 'increment', 'max']);
    expect(lineModifiers(interval, 2)).toEqual(['eachRep', 'load', 'increment', 'max']);
    const marked = addLineModifier(interval, 1, 'max');
    expect(lineModifiers(marked, 1)).toEqual(['eachRep', 'load', 'max']);
  });

  it('adding EACH REP sets empty reps to 1', () => {
    const empty: EmomDraft = { ...interval, slots: [[emomRow('row', '')]] };
    const added = addLineModifier(empty, 0, 'eachRep');
    expect(added.slots[0][0].reps).toBe('1');
    expect(added.slots[0][0].repDescription).toEqual({ amount: '', unit: 'm' });
    expect(lineModifierOn(added, 0, 'eachRep')).toBe(true);
    expect(removeLineModifier(added, 0, 'eachRep').slots[0][0].repDescription).toBeNull();
  });

  it('adding MAX clears reps and increment, removing it leaves empty reps', () => {
    const withIncrement = setLineModifierValue(addLineModifier(interval, 1, 'increment'), 1, 'increment', '2');
    expect(lineModifierValue(withIncrement, 1, 'increment')).toBe('2');
    const marked = addLineModifier(withIncrement, 1, 'max');
    expect(marked.slots[0][1]).toMatchObject({ max: true, reps: '' });
    expect(lineModifierOn(marked, 1, 'increment')).toBe(false);
    expect(marked.slots[0][1].increment).toBeUndefined();
    const unmarked = removeLineModifier(marked, 1, 'max');
    expect(lineModifierOn(unmarked, 1, 'max')).toBe(false);
    expect(unmarked.slots[0][1].reps).toBe('');
    expect(lineModifiers(unmarked, 1)).toContain('increment');
  });

  it('MAX can\'t be added to a line that isn\'t its interval\'s last', () => {
    expect(addLineModifier(interval, 0, 'max')).toBe(interval);
  });

  it('removing clears the value', () => {
    const loaded = setLineModifierValue(addLineModifier(interval, 0, 'load'), 0, 'load', '95/65 lb');
    expect(lineModifierValue(loaded, 0, 'load')).toBe('95/65 lb');
    const removed = removeLineModifier(loaded, 0, 'load');
    expect(lineModifierOn(removed, 0, 'load')).toBe(false);
    expect('load' in firstInterval(removed)[0]).toBe(false);
    const inc = removeLineModifier(setLineModifierValue(addLineModifier(interval, 0, 'increment'), 0, 'increment', '1'), 0, 'increment');
    expect(lineModifierOn(inc, 0, 'increment')).toBe(false);
    expect('increment' in firstInterval(inc)[0]).toBe(false);
  });
});
