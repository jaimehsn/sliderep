import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { Screen } from '@/components/screen';
import { colors, fonts } from '@/constants/theme';
import { useProfile } from '@/hooks/use-profile';
import { WodConfig } from '@/constants/wod-engine';
import { getWorkout } from '@/db/workouts';
import { getOwnSessions, isCertified, StoredSession } from '@/db/sessions';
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
                    <View style={styles.cardTags}>
                      <Text style={styles.cardMode}>{config.mode}</Text>
                      {/* Change certified-sessions: the judge was identified by QR. */}
                      {isCertified(session) && <Text style={styles.certifiedTag}>CERTIFIED</Text>}
                    </View>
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
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  closeBtn: {
    marginLeft: 16,
  },
  closeBtnPressed: {
    opacity: 0.4,
  },
  closeBtnText: {
    fontFamily: fonts.ui,
    fontSize: 18,
    color: colors.muted,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: 24,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  cardPressed: {
    opacity: 0.5,
  },
  cardBody: {
    flex: 1,
  },
  cardMode: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.accent,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  cardTags: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  certifiedTag: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.inkDim,
    letterSpacing: 2,
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: 4,
    marginLeft: 8,
  },
  cardName: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.ink,
    letterSpacing: 2,
    textTransform: 'uppercase',
    lineHeight: 28,
  },
  cardDesc: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1,
    marginTop: 4,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  cardScore: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.inkDim,
    fontVariant: ['tabular-nums'],
  },
  cardArrow: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.mutedDim,
    marginLeft: 16,
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: colors.hairline,
  },
});
