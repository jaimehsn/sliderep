import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Text } from '@/components/text';
import { formatSessionDate } from '@/components/format-date';
import { deriveResult } from '@/components/result/replay';
import { colors, fonts } from '@/constants/theme';
import { WodConfig } from '@/constants/wod-engine';
import { StoredSession } from '@/db/sessions';

const ROW_HEIGHT = 40;
const MAX_ROWS = 4;

type Props = {
  config: WodConfig;
  /** The owner's own sessions with this workout, newest first. */
  own: StoredSession[];
  /** Sessions in which the owner judged someone else: counted, never listed. */
  foreignCount: number;
};

/**
 * Change workout-lifecycle: a used workout's previous results, collapsed under
 * one line above START. Its presence is what tells the owner, without saying
 * so, why a used workout offers no EDIT or DELETE. Rows show the unadjusted
 * score, as History's rows do; the History detail they open shows the adjusted one.
 */
export function PreviousResults({ config, own, foreignCount }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.root}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
        hitSlop={8}
      >
        <Text style={styles.toggleText}>PREVIOUS RESULTS · {own.length}</Text>
        <Text style={[styles.chevron, { transform: [{ rotate: open ? '90deg' : '-90deg' }] }]}>›</Text>
      </Pressable>

      {open && (
        <ScrollView style={styles.panel} nestedScrollEnabled>
          {own.map((session) => {
            const log = session.events.map((e, i) => ({ id: i, ok: e.kind === 'rep', t: e.t }));
            return (
              <Pressable
                key={session.id}
                onPress={() => router.push({ pathname: '/history/[id]', params: { id: session.id } })}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Text style={styles.date} numberOfLines={1}>{formatSessionDate(session.createdAt)}</Text>
                <Text style={styles.score} numberOfLines={1}>{deriveResult(config, log).scoreValue}</Text>
                <Text style={styles.arrow}>›</Text>
              </Pressable>
            );
          })}
          {foreignCount > 0 && (
            <View style={styles.row}>
              <Text style={styles.foreign}>Judged for others · {foreignCount}</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  pressed: {
    opacity: 0.5,
  },
  toggleText: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2,
  },
  chevron: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.muted,
    marginLeft: 8,
  },
  panel: {
    maxHeight: ROW_HEIGHT * MAX_ROWS,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  date: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1,
  },
  score: {
    flexShrink: 1,
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.inkDim,
    fontVariant: ['tabular-nums'],
    marginLeft: 12,
  },
  arrow: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.mutedDim,
    marginLeft: 12,
  },
  foreign: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1,
  },
});
