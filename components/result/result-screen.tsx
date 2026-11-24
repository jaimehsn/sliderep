import { Fragment, useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { WodConfig, formatTime } from '@/constants/wod-engine';
import { LogEntry } from '@/components/judge/types';
import { acceptedIds, deriveAdjustedResult, reviewNoReps } from '@/components/result/adjust';
import { partHeading, splitAmount } from '@/components/result/replay';
import { AdjustmentChange, getAdjustments } from '@/db/session-adjustments';

type Props = {
  config: WodConfig;
  log: LogEntry[];
  athleteAlias?: string | null;
  role?: 'judge' | 'judged';
  saved: 'own' | 'foreign' | 'none' | 'saving' | 'failed';
  sessionId?: string | null;
  canAdjust?: boolean;
};

export function ResultScreen({ config, log, athleteAlias, role = 'judge', saved, sessionId = null, canAdjust = false }: Props) {
  const db = useSQLiteContext();
  const [changes, setChanges] = useState<AdjustmentChange[]>([]);
  const [packagesUsed, setPackagesUsed] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!sessionId) return;
      getAdjustments(db, sessionId).then((rows) => {
        setChanges(rows.flatMap((r) => r.changes));
        setPackagesUsed(rows.length);
      });
    }, [db, sessionId]),
  );

  const result = deriveAdjustedResult(config, log, changes);
  // Change no-rep-review: adjusting is accepting no-reps, so only while one is left to accept.
  const noRepLeft = canAdjust && reviewNoReps(config, log, acceptedIds(changes)).some((n) => n.status === 'open');
  const judgingLabel = role === 'judged'
    ? (athleteAlias ? `Judged by ${athleteAlias}` : 'Judged by anonymous')
    : (athleteAlias ? `Judging ${athleteAlias}` : 'Judging anonymous');
  const savedLabel =
    saved === 'own' ? 'Saved in your history' :
    saved === 'foreign' ? `Saved on this phone — will be delivered to ${athleteAlias} once sync exists` :
    saved === 'saving' ? 'Saving…' :
    saved === 'failed' ? "Couldn't save this session" :
    'Not saved';

  return (
    // Header, score and splits scroll as one (change responsive-review), so a long header can't squeeze the splits.
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.mode}>{config.mode}</Text>
        <Text style={styles.name}>{config.name}</Text>
        <Text style={styles.judging}>{judgingLabel}</Text>
        <Text style={styles.saved}>{savedLabel}</Text>
        {noRepLeft && sessionId != null && packagesUsed < 3 && (
          <Pressable
            onPress={() => router.push({ pathname: '/session/adjust', params: { sessionId } })}
            style={({ pressed }) => [styles.adjustBtn, pressed && styles.adjustBtnPressed]}
          >
            <Text style={styles.adjustBtnText}>ADJUST RESULT</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.scoreBlock}>
        <Text style={styles.scoreLabel}>{result.scoreLabel}</Text>
        <Text style={styles.scoreValue} allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.3}>
          {result.scoreValue}
        </Text>
      </View>

      <View style={styles.splitsContent}>
        {result.splits.map((split, i) => (
          <Fragment key={i}>
            {/* Workouts of several blocks: a header before each block's splits (change multi-block-workouts). */}
            {result.groups != null && split.blockIdx !== result.splits[i - 1]?.blockIdx && (
              <Text style={styles.groupTitle}>{result.groups[split.blockIdx ?? 0].title}</Text>
            )}
            {/* A block of several parts: a subheading before each part's splits (change shared-clock). */}
            {partHeading(result.splits, i) != null && <Text style={styles.partTitle}>{partHeading(result.splits, i)}</Text>}
            <View style={styles.splitRow}>
              <View style={styles.splitLeft}>
                <Text style={[styles.splitLabel, !split.completed && styles.splitLabelPartial]}>
                  {split.label}
                </Text>
                <Text style={styles.splitReps}>{splitAmount(split)}</Text>
              </View>
              {split.cumulativeMs != null && (
                <View style={styles.splitRight}>
                  <Text style={styles.splitCumulative}>
                    {formatTime(Math.round(split.cumulativeMs / 1000))}
                  </Text>
                  {split.lapMs != null && (
                    <Text style={styles.splitLap}>+{formatTime(Math.round(split.lapMs / 1000))}</Text>
                  )}
                </View>
              )}
            </View>
          </Fragment>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: space[6],
  },
  header: {
    paddingHorizontal: space[6],
    paddingTop: space[2],
  },
  mode: {
    ...text.eyebrow,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  name: {
    ...text.titleLg,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  judging: {
    ...text.note,
    color: colors.muted,
    marginTop: 6,
  },
  saved: {
    ...text.note,
    color: colors.accent,
    marginTop: space[1],
  },
  adjustBtn: {
    alignSelf: 'flex-start',
    borderWidth: border.hairline,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    marginTop: space[3],
  },
  adjustBtnPressed: {
    opacity: opacity.pressed,
  },
  adjustBtnText: {
    ...text.caption,
    color: colors.inkDim,
  },
  scoreBlock: {
    alignItems: 'center',
    paddingVertical: space[6],
    paddingHorizontal: space[6],
  },
  scoreLabel: {
    ...text.label,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  scoreValue: {
    ...text.numScore,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
    // Full width, so a long score shrinks to the screen instead of wrapping.
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  splitsContent: {
    paddingHorizontal: space[6],
  },
  groupTitle: {
    ...text.meta,
    color: colors.muted,
    paddingTop: space[5],
    paddingBottom: space[1],
  },
  partTitle: {
    ...text.caption,
    color: colors.muted,
    paddingTop: space[3],
    paddingBottom: space['0.5'],
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space[3],
    borderBottomWidth: border.hairline,
    borderBottomColor: colors.hairline,
  },
  splitLeft: {
    flex: 1,
  },
  splitLabel: {
    ...text.rowMd,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  splitLabelPartial: {
    color: colors.inkDim,
  },
  splitReps: {
    ...text.dataSm,
    color: colors.muted,
    marginTop: space['0.5'],
    fontVariant: ['tabular-nums'],
  },
  splitRight: {
    alignItems: 'flex-end',
  },
  splitCumulative: {
    ...text.input,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  splitLap: {
    ...text.dataSm,
    color: colors.muted,
    fontVariant: ['tabular-nums'],
    marginTop: space['0.5'],
  },
});
