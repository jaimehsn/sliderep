import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { colors, opacity, space, text } from '@/constants/theme';
import { Screen } from '@/components/screen';
import { ResultScreen } from '@/components/result/result-screen';
import { getSession, deleteSession, StoredSession } from '@/db/sessions';
import { Workout, getWorkout } from '@/db/workouts';

export default function HistoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const [session, setSession] = useState<StoredSession | null | undefined>(undefined);
  const [workout, setWorkout] = useState<Workout | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      getSession(db, id).then(async (s) => {
        // A saved session's workout always exists (FK), archived or not.
        if (s) setWorkout(await getWorkout(db, s.wodId));
        setSession(s);
      });
    }, [db, id]),
  );

  useEffect(() => {
    // Not found — already deleted, or a stale link. Nothing to show.
    if (session === null) {
      router.replace('/history');
    }
  }, [session]);

  if (!session || !workout) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete session?',
      'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSession(db, session.id);
            router.back();
          },
        },
      ],
    );
  };

  const log = session.events.map((e, i) => ({ id: i, ok: e.kind === 'rep', t: e.t }));

  return (
    <Screen style={styles.root}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
          hitSlop={12}
        >
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>
      </View>

      <ResultScreen
        config={workout.config}
        log={log}
        athleteAlias={session.judgeAlias}
        role="judged"
        saved="own"
        sessionId={session.id}
        canAdjust={false}
      />

      <Pressable
        onPress={handleDelete}
        style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
      >
        <Text style={styles.deleteBtnText}>DELETE SESSION</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: space[6],
    paddingTop: space[3],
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
  deleteBtn: {
    paddingHorizontal: space[6],
    paddingVertical: space[4],
    alignItems: 'center',
  },
  deleteBtnPressed: {
    opacity: opacity.pressed,
  },
  deleteBtnText: {
    ...text.body,
    color: colors.accent,
  },
});
