import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/text';

import { useExercisePicker } from '@/components/editor/exercise-picker';
import {
  MAX_REPS,
  TEMPLATES,
  BlockDraft,
  ContinuousDraft,
  Draft,
  DraftProblems,
  EmomDraft,
  LineFields,
  LineSet,
  PartDraft,
  RepUnit,
  RoundsPart,
  addLine,
  addLineToSlot,
  addPart,
  applyTemplate,
  endsInAmrap,
  forTimeReps,
  parseCount,
  parseInterval,
  partProblems,
  removeLine,
  removePart,
  restWindowTotal,
  setLineReps,
  setLines,
  setPartKind,
  setRepDescription,
  setSameReps,
  templateOf,
  updateLineFields,
  updatePart,
} from '@/components/editor/draft';
import {
  MODIFIERS,
  ModifierId,
  addBlockModifier,
  addLineModifier,
  addPartModifier,
  blockModifierOn,
  blockModifierValue,
  blockModifiers,
  blockRestWindow,
  lineModifierOn,
  lineModifierValue,
  lineModifiers,
  partModifierOn,
  partModifierValue,
  partModifiers,
  removeBlockModifier,
  setBlockRestWindow,
  removeLineModifier,
  removePartModifier,
  setBlockModifierValue,
  setLineModifierValue,
  setPartModifierValue,
} from '@/components/editor/modifiers';
import { colors, fonts } from '@/constants/theme';
import type { Exercise } from '@/db/exercises';

/** A reps field takes as many digits as the limit has (change responsive-review). */
const REPS_DIGITS = String(MAX_REPS).length;

const UNITS: RepUnit[] = ['m', 'cal', 's'];

/**
 * One block of the workout editor (change multi-block-workouts): its template, its
 * parameters, its modifiers and its lines with the exercise picker. A FOR TIME or
 * AMRAP block is a time setting plus parts (change shared-clock); with one part it
 * has no part header. `problems` are this block's own, keyed as `validateDraft` keys
 * them. `restAfter`, given for every block but the last of several, is the block's
 * REST AFTER modifier (change editor-modifiers), kept on the workout's block.
 */
export function BlockEditor({
  draft,
  onChange,
  problems,
  restAfter,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  problems: DraftProblems;
  restAfter?: { value: string | undefined; onChange: (value: string | undefined) => void; problem?: string };
}) {
  const template = templateOf(draft);
  // The block's modifiers act on the draft plus its REST AFTER; each change goes back to where it lives.
  const block: BlockDraft = { draft, ...(restAfter?.value !== undefined ? { restAfter: restAfter.value } : {}) };
  const applyBlock = (next: BlockDraft) => {
    if (next.draft !== draft) onChange(next.draft);
    if (restAfter && next.restAfter !== restAfter.value) restAfter.onChange(next.restAfter);
  };
  // REST AT has two fields, so two problems shown as one (change rest-window).
  const restWindowProblem = [problems.restWindowAt, problems.restWindowSeconds].filter(Boolean).join(' · ') || undefined;
  const blockProblem = (id: ModifierId): string | undefined =>
    id === 'timeCap' ? problems.minutes :
    id === 'restWindow' ? restWindowProblem :
    id === 'work' ? problems.work :
    id === 'restAfter' ? restAfter?.problem : undefined;
  const restWindow = blockRestWindow(block);
  const blockEntries: ModifierEntry[] = blockModifiers(block, { restAfter: restAfter != null }).map((id) => ({
    id,
    on: blockModifierOn(block, id),
    value: blockModifierValue(block, id),
    setValue: (value) => applyBlock(setBlockModifierValue(block, id, value)),
    add: () => applyBlock(addBlockModifier(block, id)),
    remove: () => applyBlock(removeBlockModifier(block, id)),
    problem: blockProblem(id),
    content: id === 'restWindow' && restWindow ? (
      <>
        <TextInput
          value={restWindow.at}
          onChangeText={(at) => applyBlock(setBlockRestWindow(block, { ...restWindow, at }))}
          keyboardType="number-pad"
          style={styles.numberInput}
        />
        <Text style={[styles.smallLabel, styles.unitLabel]}>MIN</Text>
        <TextInput
          value={restWindow.seconds}
          onChangeText={(seconds) => applyBlock(setBlockRestWindow(block, { ...restWindow, seconds }))}
          keyboardType="number-pad"
          style={styles.numberInput}
        />
        <Text style={[styles.smallLabel, styles.unitLabel]}>SEC</Text>
      </>
    ) : undefined,
  }));

  return (
    <>
      {/* Template: fills the block's time setting and parts (change shared-clock). */}
      <Text style={[styles.label, styles.spaced]}>TEMPLATE</Text>
      <View style={styles.segments}>
        {TEMPLATES.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => onChange(applyTemplate(draft, t.id))}
            style={[styles.segment, template === t.id && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, template === t.id && styles.segmentTextOn]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
      {draft.format === 'emom' ? (
        <EmomEditor draft={draft} onChange={onChange} problems={problems} blockEntries={blockEntries} />
      ) : (
        <PartsEditor draft={draft} onChange={onChange} problems={problems} blockEntries={blockEntries} />
      )}
    </>
  );
}

// ─── Modifiers (change editor-modifiers) ────────────────────────────────────

/** One modifier at one level, bound to its draft: rows for the ones on, the menu for the rest. */
type ModifierEntry = {
  id: ModifierId;
  on: boolean;
  /** A number or text modifier's value. */
  value?: string;
  setValue: (value: string) => void;
  add: () => void;
  remove: () => void;
  problem?: string;
  /** EACH REP's own row content (amount and unit). */
  content?: ReactNode;
};

/** The rows of the modifiers that are on, then "+ MODIFIER" with the others (none left: no menu). */
function ModifierList({ entries, small = false }: { entries: ModifierEntry[]; small?: boolean }) {
  const [open, setOpen] = useState(false);
  const on = entries.filter((e) => e.on);
  const off = entries.filter((e) => !e.on);
  const labelStyle = small ? styles.smallLabel : [styles.label, styles.modifierLabel];
  return (
    <>
      {on.map((entry) => {
        const { kind, rowLabel } = MODIFIERS[entry.id];
        return (
          <Fragment key={entry.id}>
            <View style={styles.modifierRow}>
              <Text style={labelStyle}>{rowLabel}</Text>
              {entry.content}
              {kind === 'number' && (
                <TextInput
                  value={entry.value ?? ''}
                  onChangeText={entry.setValue}
                  keyboardType="number-pad"
                  style={styles.numberInput}
                />
              )}
              {kind === 'increment' && <IncrementField value={entry.value ?? ''} onChange={entry.setValue} />}
              {kind === 'text' && (
                <TextInput
                  value={entry.value ?? ''}
                  onChangeText={entry.setValue}
                  placeholder="E.G. 95/65 LB"
                  placeholderTextColor={colors.mutedDim}
                  autoCorrect={false}
                  style={styles.textInput}
                />
              )}
              <View style={styles.flex} />
              <Pressable onPress={entry.remove} hitSlop={10}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
            {entry.problem && <Text style={styles.problem}>{entry.problem}</Text>}
          </Fragment>
        );
      })}
      {off.length > 0 && (
        <>
          <Pressable onPress={() => setOpen(!open)} hitSlop={6}>
            <Text style={small ? styles.addSmall : [styles.addSmall, styles.addModifier]}>{open ? '− MODIFIER' : '+ MODIFIER'}</Text>
          </Pressable>
          {open && (
            <View style={styles.segments}>
              {off.map((entry) => (
                <Pressable
                  key={entry.id}
                  onPress={() => {
                    entry.add();
                    setOpen(false);
                  }}
                  style={({ pressed }) => [styles.unit, pressed && styles.pressed]}
                >
                  <Text style={styles.segmentText}>{MODIFIERS[entry.id].menuLabel}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </>
  );
}

/**
 * `+/ROUND` (change round-ladders): a + / - selector, then the step's digits on a number pad,
 * which has no minus sign on Android. The value keeps the sign as a leading "-".
 */
function IncrementField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const down = value.trim().startsWith('-');
  const digits = value.trim().replace(/^-/, '');
  return (
    <>
      {(['+', '-'] as const).map((sign) => {
        const on = (sign === '-') === down;
        return (
          <Pressable
            key={sign}
            onPress={() => onChange(sign === '-' ? `-${digits}` : digits)}
            style={[styles.unit, on && styles.segmentOn]}
            hitSlop={4}
          >
            <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{sign}</Text>
          </Pressable>
        );
      })}
      <TextInput
        value={digits}
        onChangeText={(next) => onChange(`${down ? '-' : ''}${next}`)}
        keyboardType="number-pad"
        style={styles.numberInput}
      />
    </>
  );
}

/** A part's modifiers, bound to the part. */
function partEntries(part: PartDraft, setPart: (part: PartDraft) => void, problems: DraftProblems): ModifierEntry[] {
  return partModifiers(part).map((id) => ({
    id,
    on: partModifierOn(part, id),
    value: partModifierValue(part, id),
    setValue: (value) => setPart(setPartModifierValue(part, id, value)),
    add: () => setPart(addPartModifier(part, id)),
    remove: () => setPart(removePartModifier(part, id)),
    problem: id === 'restBetweenRounds' ? problems.rest : undefined,
  }));
}

// ─── FOR TIME / AMRAP: a time setting plus parts (change shared-clock) ─────

function PartsEditor({
  draft,
  onChange,
  problems,
  blockEntries,
}: {
  draft: ContinuousDraft;
  onChange: (draft: Draft) => void;
  problems: DraftProblems;
  blockEntries: ModifierEntry[];
}) {
  // A block ending in AMRAP has a required duration, a parameter; otherwise the time is the TIME CAP modifier.
  const duration = endsInAmrap(draft) ? (
    <View style={styles.paramPair}>
      <Text style={styles.label}>DURATION (MIN)</Text>
      <TextInput
        value={draft.minutes ?? ''}
        onChangeText={(minutes) => onChange({ ...draft, minutes })}
        keyboardType="number-pad"
        style={styles.numberInput}
      />
    </View>
  ) : null;
  const durationProblem = endsInAmrap(draft) ? problems.minutes : undefined;
  // The block's length on the clock with a REST AT (change rest-window), like an EMOM's TOTAL.
  const totalText = restWindowTotal(draft);
  const total = totalText != null ? <Text style={[styles.label, styles.totalLine]}>TOTAL {totalText}</Text> : null;
  const setPart = (index: number, part: PartDraft) => onChange(updatePart(draft, index, part));

  if (draft.parts.length === 1) {
    // One part: no part header, the block's and the part's modifiers together.
    const [part] = draft.parts;
    const own = partProblems(problems, 0);
    return (
      <>
        {part.kind === 'rounds' ? (
          <RoundsParams part={part} onChange={(p) => setPart(0, p)} problems={own} />
        ) : (
          <View style={[styles.paramRow, styles.spaced]}>{duration}</View>
        )}
        {durationProblem && <Text style={styles.problem}>{durationProblem}</Text>}
        <ModifierList entries={[...blockEntries, ...partEntries(part, (p) => setPart(0, p), own)]} />
        {total}
        <Text style={[styles.label, styles.spaced]}>EXERCISES</Text>
        <LinesEditor set={part} onChange={(p) => setPart(0, p)} problems={own} />
        <Pressable onPress={() => onChange(addPart(draft))} hitSlop={6}>
          <Text style={[styles.addSmall, styles.addPart]}>+ PART</Text>
        </Pressable>
      </>
    );
  }

  return (
    <>
      {duration && <View style={[styles.paramRow, styles.spaced]}>{duration}</View>}
      {durationProblem && <Text style={styles.problem}>{durationProblem}</Text>}
      <ModifierList entries={blockEntries} />
      {total}
      {draft.parts.map((part, p) => {
        const own = partProblems(problems, p);
        return (
          <View key={p} style={styles.part}>
            <View style={styles.partHeader}>
              <Text style={styles.partTitle}>PART {p + 1}</Text>
              {(['rounds', 'amrap'] as const).map((kind) => (
                <Pressable
                  key={kind}
                  onPress={() => onChange(setPartKind(draft, p, kind))}
                  style={[styles.unit, part.kind === kind && styles.segmentOn]}
                >
                  <Text style={[styles.segmentText, part.kind === kind && styles.segmentTextOn]}>{kind === 'rounds' ? 'ROUNDS' : 'AMRAP'}</Text>
                </Pressable>
              ))}
              <View style={styles.flex} />
              <Pressable onPress={() => onChange(removePart(draft, p))} hitSlop={10}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
            {own.kind && <Text style={styles.problem}>{own.kind}</Text>}
            {part.kind === 'rounds' && <RoundsParams part={part} onChange={(next) => setPart(p, next)} problems={own} />}
            <ModifierList entries={partEntries(part, (next) => setPart(p, next), own)} />
            <LinesEditor set={part} onChange={(next) => setPart(p, next)} problems={own} />
          </View>
        );
      })}
      <Pressable
        onPress={() => onChange(addPart(draft))}
        style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
      >
        <Text style={styles.addBtnText}>+ PART</Text>
      </Pressable>
    </>
  );
}

/** A ROUNDS part's parameter (ROUNDS) and editing aid ("same reps every round"). */
function RoundsParams({
  part,
  onChange,
  problems,
}: {
  part: RoundsPart;
  onChange: (part: RoundsPart) => void;
  problems: DraftProblems;
}) {
  return (
    <>
      <View style={[styles.paramRow, styles.spaced]}>
        <Text style={styles.label}>ROUNDS</Text>
        <TextInput
          value={part.rounds}
          onChangeText={(rounds) => onChange({ ...part, rounds })}
          keyboardType="number-pad"
          style={styles.numberInput}
        />
      </View>
      {problems.rounds && <Text style={styles.problem}>{problems.rounds}</Text>}
      <Pressable
        onPress={() => onChange(setSameReps(part, !part.sameReps))}
        style={({ pressed }) => [styles.checkRow, pressed && styles.pressed]}
      >
        <Text style={styles.check}>{part.sameReps ? '[x]' : '[ ]'}</Text>
        <Text style={styles.checkLabel}>SAME REPS EVERY ROUND</Text>
      </Pressable>
    </>
  );
}

// ─── EMOM ───────────────────────────────────────────────────────────────────

function EmomEditor({
  draft,
  onChange,
  problems,
  blockEntries,
}: {
  draft: EmomDraft;
  onChange: (draft: Draft) => void;
  problems: DraftProblems;
  blockEntries: ModifierEntry[];
}) {
  // The interval's name (minute only at 60 s) and the total time once both fields are valid.
  const every = parseInterval(draft.every);
  const intervals = parseCount(draft.intervals);
  const emomUnit = (every ?? 60) === 60 ? 'MINUTE' : 'INTERVAL';
  const emomTotal = every != null && intervals != null
    ? `${Math.floor((every * intervals) / 60)}:${String((every * intervals) % 60).padStart(2, '0')}`
    : null;
  return (
    <>
      <View style={[styles.paramRow, styles.spaced]}>
        <Text style={styles.label}>EVERY (SEC)</Text>
        <TextInput
          value={draft.every}
          onChangeText={(value) => onChange({ ...draft, every: value })}
          keyboardType="number-pad"
          style={styles.numberInput}
        />
        {/* Label and field kept together when the row wraps (change rest-steps). */}
        <View style={[styles.paramPair, styles.paramGap]}>
          <Text style={styles.label}>INTERVALS</Text>
          <TextInput
            value={draft.intervals}
            onChangeText={(value) => onChange({ ...draft, intervals: value })}
            keyboardType="number-pad"
            style={styles.numberInput}
          />
        </View>
      </View>
      {/* On its own line: beside EVERY / INTERVALS it ran off narrow screens. */}
      {emomTotal != null && <Text style={[styles.label, styles.totalLine]}>TOTAL {emomTotal}</Text>}
      {problems.every && <Text style={styles.problem}>{problems.every}</Text>}
      {problems.intervals && <Text style={styles.problem}>{problems.intervals}</Text>}
      <ModifierList entries={blockEntries} />
      <Text style={[styles.label, styles.spaced]}>{`${emomUnit} SEQUENCE (REPEATS)`}</Text>
      <LinesEditor set={draft} onChange={onChange} problems={problems} emomUnit={emomUnit} />
    </>
  );
}

// ─── Lines of a part or of an EMOM's sequence ───────────────────────────────

function LinesEditor<T extends LineSet>({
  set,
  onChange,
  problems,
  emomUnit,
}: {
  set: T;
  onChange: (set: T) => void;
  problems: DraftProblems;
  emomUnit?: 'MINUTE' | 'INTERVAL';
}) {
  // Which line the picker fills: an index, or null when closed.
  const [pickerFor, setPickerFor] = useState<number | null>(null);
  const lines = setLines(set);
  const emom = 'slots' in set ? (set as EmomDraft) : null;
  const part = emom ? null : (set as PartDraft);
  const rounds = part?.kind === 'rounds' ? (parseCount(part.rounds) ?? 1) : 1;
  const perRound = part?.kind === 'rounds' && !part.sameReps;
  const short = emomUnit === 'MINUTE' ? 'MIN' : 'INT';
  // EMOM: each flat line's interval, and whether it opens / closes that interval (change emom-multi-exercise-intervals).
  const emomPos = emom
    ? emom.slots.flatMap((slot, s) => slot.map((_, l) => ({ slot: s, first: l === 0, last: l === slot.length - 1 })))
    : [];

  const update = (index: number, patch: Partial<LineFields>) => onChange(updateLineFields(set, index, patch));

  // The picker is hosted by the editor screen (`ExercisePickerHost`); the pick goes to this render's `update`,
  // read through a ref so a line added just before opening it is already in `set`.
  const openPicker = useExercisePicker();
  const pickRef = useRef<(exercise: Exercise) => void>(() => {});
  useEffect(() => {
    pickRef.current = (exercise) => {
      if (pickerFor != null) update(pickerFor, { exercise: { id: exercise.id, name: exercise.name } });
      setPickerFor(null);
    };
  });
  const picking = pickerFor != null;
  useEffect(() => {
    if (picking) openPicker({ onPick: (exercise) => pickRef.current(exercise), onClose: () => setPickerFor(null) });
  }, [picking, openPicker]);
  const repsOf = (i: number): string =>
    part?.kind === 'rounds' ? forTimeReps(part, part.rows[i], 0) : part ? part.rows[i].reps : emom!.slots.flat()[i].reps;

  // A line's modifiers (change editor-modifiers): EACH REP, LOAD, and on an EMOM `+/ROUND` and MAX.
  const lineEntries = (i: number, line: LineFields): ModifierEntry[] =>
    lineModifiers(set, i).map((id) => ({
      id,
      on: lineModifierOn(set, i, id),
      value: lineModifierValue(set, i, id),
      setValue: (value) => onChange(setLineModifierValue(set, i, id, value)),
      add: () => onChange(addLineModifier(set, i, id)),
      remove: () => onChange(removeLineModifier(set, i, id)),
      content: id === 'eachRep' && line.repDescription ? (
        <>
          <TextInput
            value={line.repDescription.amount}
            onChangeText={(amount) => onChange(setRepDescription(set, i, { ...line.repDescription!, amount }))}
            keyboardType="number-pad"
            style={styles.numberInput}
          />
          {UNITS.map((unit) => (
            <Pressable
              key={unit}
              onPress={() => onChange(setRepDescription(set, i, { ...line.repDescription!, unit }))}
              style={[styles.unit, line.repDescription?.unit === unit && styles.segmentOn]}
            >
              <Text style={[styles.segmentText, line.repDescription?.unit === unit && styles.segmentTextOn]}>{unit}</Text>
            </Pressable>
          ))}
        </>
      ) : undefined,
    }));

  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          <View style={styles.line}>
            <View style={styles.lineHeader}>
              <Text style={styles.lineIndex}>
                {!emom ? `${i + 1}` : emomPos[i].first ? `${short} ${emomPos[i].slot + 1}` : '+'}
              </Text>
              <Pressable
                onPress={() => setPickerFor(i)}
                style={({ pressed }) => [styles.exerciseBtn, pressed && styles.pressed]}
              >
                <Text style={[styles.exerciseName, !line.exercise && styles.exerciseEmpty]}>
                  {line.exercise?.name ?? 'PICK EXERCISE'}
                </Text>
              </Pressable>
              <Pressable onPress={() => onChange(removeLine(set, i))} hitSlop={10}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>

            {/* Reps: per round, or one value; a MAX line has none (change max-lines). */}
            {perRound && part?.kind === 'rounds' ? (
              <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.roundsRow}>
                {Array.from({ length: rounds }, (_, r) => (
                  <View key={r} style={styles.roundField}>
                    <Text style={styles.smallLabel}>R{r + 1}</Text>
                    <TextInput
                      value={forTimeReps(part, part.rows[i], r)}
                      onChangeText={(value) => onChange(setLineReps(set, i, value, r))}
                      keyboardType="number-pad"
                      maxLength={REPS_DIGITS}
                      style={styles.numberInput}
                    />
                  </View>
                ))}
              </ScrollView>
            ) : (
              !emom?.slots.flat()[i].max && (
                <View style={styles.paramRow}>
                  <Text style={styles.smallLabel}>REPS</Text>
                  <TextInput
                    value={repsOf(i)}
                    onChangeText={(value) => onChange(setLineReps(set, i, value))}
                    keyboardType="number-pad"
                    maxLength={REPS_DIGITS}
                    style={styles.numberInput}
                  />
                </View>
              )
            )}

            <ModifierList entries={lineEntries(i, line)} small />

            {problems[`line:${i}`] && <Text style={styles.problem}>{problems[`line:${i}`]}</Text>}
          </View>
          {emom && emomPos[i].last && (
            <Pressable
              onPress={() => {
                onChange(addLineToSlot(emom, emomPos[i].slot) as T);
                setPickerFor(i + 1);
              }}
              hitSlop={6}
            >
              <Text style={styles.addSmall}>
                + EXERCISE IN {short} {emomPos[i].slot + 1}
              </Text>
            </Pressable>
          )}
        </Fragment>
      ))}

      <Pressable
        onPress={() => {
          onChange(addLine(set));
          setPickerFor(lines.length);
        }}
        style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
      >
        <Text style={styles.addBtnText}>{emom ? `+ ADD ${emomUnit}` : '+ ADD EXERCISE'}</Text>
      </Pressable>
      {problems.lines && <Text style={styles.problem}>{problems.lines}</Text>}

    </>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.4,
  },
  label: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2,
  },
  smallLabel: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
    marginRight: 8,
  },
  spaced: {
    marginTop: 24,
  },
  problem: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.accent,
    letterSpacing: 1,
    marginTop: 6,
  },
  segments: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
    marginTop: 8,
  },
  segment: {
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  segmentOn: {
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  segmentText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.inkDim,
    letterSpacing: 1.5,
  },
  segmentTextOn: {
    color: colors.bg,
  },
  paramRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    rowGap: 8,
    marginTop: 8,
  },
  paramPair: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLine: {
    marginTop: 8,
  },
  paramGap: {
    marginLeft: 16,
  },
  numberInput: {
    minWidth: 56,
    fontFamily: fonts.ui,
    fontSize: 16,
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairlineStrong,
    paddingVertical: 4,
    paddingHorizontal: 6,
    marginLeft: 8,
    marginRight: 8,
    textAlign: 'center',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  check: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.ink,
    marginRight: 8,
  },
  checkLabel: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.inkDim,
    letterSpacing: 1.5,
  },
  line: {
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
    paddingVertical: 12,
  },
  lineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lineIndex: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.accent,
    letterSpacing: 1.5,
    minWidth: 44,
  },
  exerciseBtn: {
    flex: 1,
  },
  exerciseName: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
    letterSpacing: 1.5,
  },
  exerciseEmpty: {
    color: colors.muted,
  },
  remove: {
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.muted,
    marginLeft: 12,
  },
  roundsRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  roundField: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4,
  },
  unit: {
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
  },
  addSmall: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
    marginTop: 10,
  },
  // A modifier's row (change editor-modifiers): label, value, ✕; wraps like the parameter rows.
  modifierRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    rowGap: 8,
    marginTop: 10,
  },
  modifierLabel: {
    marginRight: 8,
  },
  // REST AT's MIN / SEC after their fields (change rest-window).
  unitLabel: {
    marginLeft: 6,
  },
  textInput: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 120,
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.inkDim,
    letterSpacing: 1,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairlineStrong,
    paddingVertical: 4,
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  addModifier: {
    marginTop: 14,
  },
  addBtn: {
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    borderStyle: 'dashed',
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  part: {
    borderTopWidth: 1,
    borderTopColor: colors.hairlineStrong,
    marginTop: 24,
    paddingTop: 12,
  },
  partHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partTitle: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.ink,
    letterSpacing: 1.5,
    marginRight: 12,
  },
  flex: {
    flex: 1,
  },
  addPart: {
    marginTop: 16,
  },
  addBtnText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.inkDim,
    letterSpacing: 1.5,
  },
});
