// The editor's modifiers (change editor-modifiers): the optional settings of a
// block, part or line, shown only once added. Pure TS over `draft.ts`, covered by
// tests/modifiers.test.ts. This is the one place that says which modifiers apply
// at each level; a new modifier is an entry here plus its row on the screen.
//
// A modifier is "on" while its draft field is present (design decision 1): a value
// field is `undefined` when not added and '' when added but empty (saved as none);
// STOP AT FIRST MISSED INTERVAL and MAX are on while true; EACH REP while non-null.
import {
  BlockDraft,
  EmomDraft,
  RestWindowDraft,
  LineSet,
  PartDraft,
  endsInAmrap,
  isLastInSlot,
  parseCount,
  setLineIncrement,
  setLineMax,
  setLines,
  setRepDescription,
  updateLineFields,
} from '@/components/editor/draft';

export type ModifierId =
  | 'timeCap'
  | 'restWindow'
  | 'work'
  | 'stopOnMiss'
  | 'restAfter'
  | 'restBetweenRounds'
  | 'eachRep'
  | 'load'
  | 'increment'
  | 'max';

/**
 * How a modifier's row looks: `number` and `text` take a value, `option` is on
 * while shown, `repDescription` is EACH REP's amount and unit, `restWindow` is REST
 * AT's two fields, AT (MIN) and REST (SEC) (change rest-window).
 */
export type ModifierKind = 'number' | 'text' | 'option' | 'repDescription' | 'restWindow' | 'increment';

export const MODIFIERS: Record<ModifierId, { menuLabel: string; rowLabel: string; kind: ModifierKind }> = {
  timeCap: { menuLabel: 'TIME CAP', rowLabel: 'TIME CAP (MIN)', kind: 'number' },
  restWindow: { menuLabel: 'REST AT', rowLabel: 'REST AT', kind: 'restWindow' },
  work: { menuLabel: 'WORK', rowLabel: 'WORK (SEC)', kind: 'number' },
  stopOnMiss: { menuLabel: 'STOP AT FIRST MISSED INTERVAL', rowLabel: 'STOP AT FIRST MISSED INTERVAL', kind: 'option' },
  restAfter: { menuLabel: 'REST AFTER', rowLabel: 'REST AFTER (SEC)', kind: 'number' },
  restBetweenRounds: { menuLabel: 'REST BETWEEN ROUNDS', rowLabel: 'REST BETWEEN ROUNDS (SEC)', kind: 'number' },
  eachRep: { menuLabel: 'EACH REP', rowLabel: 'EACH REP', kind: 'repDescription' },
  load: { menuLabel: 'LOAD', rowLabel: 'LOAD', kind: 'text' },
  increment: { menuLabel: '+/ROUND', rowLabel: '+/ROUND', kind: 'increment' },
  max: { menuLabel: 'MAX', rowLabel: 'MAX', kind: 'option' },
};

// ─── Block: TIME CAP, REST AT, WORK, STOP AT FIRST MISSED INTERVAL, REST AFTER ──────

/**
 * The block modifiers that apply, in order. TIME CAP only on a block of ROUNDS
 * parts (a block ending in AMRAP shows its duration as a parameter); REST AT on any
 * FOR TIME or AMRAP block (change rest-window); REST AFTER only when the screen says
 * the block has one (every block but the last).
 */
export function blockModifiers(block: BlockDraft, { restAfter }: { restAfter: boolean }): ModifierId[] {
  const { draft } = block;
  const ids: ModifierId[] = draft.format === 'emom' ? ['work', 'stopOnMiss'] : endsInAmrap(draft) ? ['restWindow'] : ['timeCap', 'restWindow'];
  return restAfter ? [...ids, 'restAfter'] : ids;
}

export function blockModifierOn(block: BlockDraft, id: ModifierId): boolean {
  const { draft } = block;
  switch (id) {
    case 'timeCap':
      return draft.format === 'continuous' && !endsInAmrap(draft) && draft.minutes !== undefined;
    case 'restWindow':
      return draft.format === 'continuous' && draft.restWindow !== undefined;
    case 'work':
      return draft.format === 'emom' && draft.work !== undefined;
    case 'stopOnMiss':
      return draft.format === 'emom' && draft.stopOnMiss;
    case 'restAfter':
      return block.restAfter !== undefined;
    default:
      return false;
  }
}

/** A number modifier's value ('' when added but empty), or undefined when not added. */
export function blockModifierValue(block: BlockDraft, id: ModifierId): string | undefined {
  const { draft } = block;
  if (id === 'timeCap' && draft.format === 'continuous') return draft.minutes;
  if (id === 'work' && draft.format === 'emom') return draft.work;
  if (id === 'restAfter') return block.restAfter;
  return undefined;
}

/** Sets a block modifier's value: a string adds it (or changes it), undefined removes it. */
export function setBlockModifierValue(block: BlockDraft, id: ModifierId, value: string | undefined): BlockDraft {
  const { draft } = block;
  if (id === 'timeCap' && draft.format === 'continuous') return { ...block, draft: withField(draft, 'minutes', value) };
  if (id === 'work' && draft.format === 'emom') return { ...block, draft: withField(draft, 'work', value) };
  if (id === 'restAfter') return withField(block, 'restAfter', value);
  if (id === 'stopOnMiss' && draft.format === 'emom') return { ...block, draft: { ...draft, stopOnMiss: value !== undefined } };
  // REST AT: any string adds it empty (keeping fields already typed), undefined removes it.
  if (id === 'restWindow' && draft.format === 'continuous') {
    if (value === undefined) return { ...block, draft: withRestWindow(draft, undefined) };
    return { ...block, draft: withRestWindow(draft, draft.restWindow ?? { at: '', seconds: '' }) };
  }
  return block;
}

/** REST AT's two fields, or undefined when not added (change rest-window). */
export function blockRestWindow(block: BlockDraft): RestWindowDraft | undefined {
  return block.draft.format === 'continuous' ? block.draft.restWindow : undefined;
}

/** Sets REST AT's fields on a FOR TIME or AMRAP block. */
export function setBlockRestWindow(block: BlockDraft, restWindow: RestWindowDraft): BlockDraft {
  return block.draft.format === 'continuous' ? { ...block, draft: withRestWindow(block.draft, restWindow) } : block;
}

function withRestWindow<D extends { restWindow?: RestWindowDraft }>(draft: D, restWindow: RestWindowDraft | undefined): D {
  if (restWindow !== undefined) return { ...draft, restWindow };
  const { restWindow: _removed, ...rest } = draft;
  return rest as D;
}

export function addBlockModifier(block: BlockDraft, id: ModifierId): BlockDraft {
  return setBlockModifierValue(block, id, '');
}

export function removeBlockModifier(block: BlockDraft, id: ModifierId): BlockDraft {
  return setBlockModifierValue(block, id, undefined);
}

// ─── Part: REST BETWEEN ROUNDS ──────────────────────────────────────────────

/**
 * REST BETWEEN ROUNDS applies to a ROUNDS part from 2 rounds, or while it is on (so a
 * 1-round part can still remove it), and to every AMRAP part (change amrap-round-rest).
 */
export function partModifiers(part: PartDraft): ModifierId[] {
  if (part.kind === 'amrap') return ['restBetweenRounds'];
  return (parseCount(part.rounds) ?? 0) >= 2 || part.rest !== undefined ? ['restBetweenRounds'] : [];
}

export function partModifierOn(part: PartDraft, id: ModifierId): boolean {
  return id === 'restBetweenRounds' && part.rest !== undefined;
}

export function partModifierValue(part: PartDraft, id: ModifierId): string | undefined {
  return id === 'restBetweenRounds' ? part.rest : undefined;
}

export function setPartModifierValue(part: PartDraft, id: ModifierId, value: string | undefined): PartDraft {
  return id === 'restBetweenRounds' ? withField(part, 'rest', value) : part;
}

export function addPartModifier(part: PartDraft, id: ModifierId): PartDraft {
  return setPartModifierValue(part, id, '');
}

export function removePartModifier(part: PartDraft, id: ModifierId): PartDraft {
  return setPartModifierValue(part, id, undefined);
}

// ─── Line: EACH REP, LOAD, +/ROUND, MAX ─────────────────────────────────────

function emomOf(set: LineSet): EmomDraft | null {
  return 'slots' in set ? set : null;
}

/**
 * The line modifiers that apply: EACH REP and LOAD everywhere; `+/ROUND` on a non-MAX EMOM line,
 * an AMRAP line, and a ROUNDS line with "same reps" on and 2 rounds or more, or while one is set
 * (change round-ladders); MAX on an interval's last line.
 */
export function lineModifiers(set: LineSet, index: number): ModifierId[] {
  const ids: ModifierId[] = ['eachRep', 'load'];
  const emom = emomOf(set);
  if (!emom) {
    const part = set as PartDraft;
    const ladder =
      part.kind === 'amrap' ||
      (part.sameReps && (parseCount(part.rounds) ?? 1) >= 2) ||
      part.rows[index]?.increment !== undefined;
    if (ladder) ids.push('increment');
    return ids;
  }
  if (!emom.slots.flat()[index]?.max) ids.push('increment');
  if (isLastInSlot(emom, index)) ids.push('max');
  return ids;
}

export function lineModifierOn(set: LineSet, index: number, id: ModifierId): boolean {
  const line = setLines(set)[index];
  if (!line) return false;
  const row = emomOf(set)?.slots.flat()[index];
  switch (id) {
    case 'eachRep':
      return line.repDescription != null;
    case 'load':
      return line.load !== undefined;
    case 'increment':
      return line.increment !== undefined && !row?.max;
    case 'max':
      return row?.max === true;
    default:
      return false;
  }
}

/** LOAD's or `+/ROUND`'s value; EACH REP and MAX are read from the line itself. */
export function lineModifierValue(set: LineSet, index: number, id: ModifierId): string | undefined {
  if (id === 'load') return setLines(set)[index]?.load;
  if (id === 'increment') return setLines(set)[index]?.increment;
  return undefined;
}

export function setLineModifierValue<T extends LineSet>(set: T, index: number, id: ModifierId, value: string | undefined): T {
  if (id === 'load') return updateLineFields(set, index, { load: value });
  if (id === 'increment') return setLineIncrement(set, index, value);
  return set;
}

/** Adds a line modifier: EACH REP fills empty reps with 1 (as `setRepDescription` does); MAX clears reps and increment. */
export function addLineModifier<T extends LineSet>(set: T, index: number, id: ModifierId): T {
  const emom = emomOf(set);
  if (id === 'eachRep') return setRepDescription(set, index, { amount: '', unit: 'm' });
  if (id === 'max' && emom) return setLineMax(emom, index, true) as unknown as T;
  return setLineModifierValue(set, index, id, '');
}

export function removeLineModifier<T extends LineSet>(set: T, index: number, id: ModifierId): T {
  const emom = emomOf(set);
  if (id === 'eachRep') return setRepDescription(set, index, null);
  if (id === 'max' && emom) return setLineMax(emom, index, false) as unknown as T;
  return setLineModifierValue(set, index, id, undefined);
}

// ─── Shared ─────────────────────────────────────────────────────────────────

/** Sets `key` to a string, or removes it when `value` is undefined. */
function withField<O extends object, K extends keyof O>(obj: O, key: K, value: string | undefined): O {
  if (value !== undefined) return { ...obj, [key]: value };
  const { [key]: _removed, ...rest } = obj;
  return rest as O;
}
