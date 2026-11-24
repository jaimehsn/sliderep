import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { Screen } from '@/components/screen';
import { colors, opacity, space, text } from '@/constants/theme';
import { useProfile } from '@/hooks/use-profile';
import { WodConfig } from '@/constants/wod-engine';
import { getWorkout } from '@/db/workouts';
import { getOwnSessions, StoredSession } from '@/db/sessions';
import { deriveResult } from '@/components/result/replay';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(ms: number): string {
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} · ${hh}:${mm}`;
}

export default function HistoryIndexScreen() {
  const db = useSQLiteContext();
  const { profile, loaded: profileLoaded } = useProfile();
  const [sessions, setSessions] = useState<StoredSession[] | null>(null);
  const [configs, setConfigs] = useState<Map<string, WodConfig>>(new Map());

  useFocusEffect(
    useCallback(() => {
      if (!profileLoaded) return;
      if (!profile) {
        setSessions([]);
        return;
      }
      getOwnSessions(db, profile.id).then(async (rows) => {
        // One load per distinct workout; every saved session's workout exists (FK).
        const ids = [...new Set(rows.map((r) => r.wodId))];
        const workouts = await Promise.all(ids.map((wodId) => getWorkout(db, wodId)));
        setConfigs(new Map(workouts.flatMap((w) => (w ? [[w.id, w.config] as const] : []))));
        setSessions(rows);
      });
    }, [db, profile, profileLoaded]),
  );

  if (!profileLoaded || sessions == null) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <Screen style={styles.root} minBottomPadding={24}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>HISTORY</Text>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
            hitSlop={12}
          >
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.divider} />

      {sessions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No sessions yet</Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {sessions.map((session, i) => {
            const config = configs.get(session.wodId);
            if (!config) return null;
            const log = session.events.map((e, idx) => ({ id: idx, ok: e.kind === 'rep', t: e.t }));
            const result = deriveResult(config, log);
            return (
              <View key={session.id}>
                <Pressable
                  onPress={() => router.push({ pathname: '/history/[id]', params: { id: session.id } })}
                  style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                >
                  <View style={styles.cardBody}>
                    <Text style={styles.cardMode}>{config.mode}</Text>
                    <Text style={styles.cardName}>{config.name}</Text>
                    <Text style={styles.cardDesc}>{formatDate(session.createdAt)}</Text>
                  </View>
                  <View style={styles.cardRight}>
                    <Text style={styles.cardScore}>{result.scoreValue}</Text>
                    <Text style={styles.cardArrow}>›</Text>
                  </View>
                </Pressable>
                {i < sessions.length - 1 && <View style={styles.separator} />}
              </View>
            );
          })}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: space[6],
    paddingTop: space[5],
    paddingBottom: space[5],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...text.label,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  closeBtn: {
    marginLeft: space[4],
  },
  closeBtnPressed: {
    opacity: opacity.pressed,
  },
  closeBtnText: {
    ...text.glyph,
    color: colors.muted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    ...text.note,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: space[6],
    paddingTop: space[2],
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space[5],
  },
  cardPressed: {
    opacity: opacity.pressed,
  },
  cardBody: {
    flex: 1,
  },
  cardMode: {
    ...text.micro,
    color: colors.accent,
    textTransform: 'uppercase',
    marginBottom: space[1],
  },
  cardName: {
    ...text.titleLg,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  cardDesc: {
    ...text.small,
    color: colors.muted,
    marginTop: space[1],
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  cardScore: {
    ...text.data,
    color: colors.inkDim,
    fontVariant: ['tabular-nums'],
  },
  cardArrow: {
    ...text.arrow,
    color: colors.mutedDim,
    marginLeft: space[4],
    marginTop: space['0.5'],
  },
  separator: {
    height: 1,
    backgroundColor: colors.hairline,
  },
});
