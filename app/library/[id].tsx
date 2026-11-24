import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { withProfile } from '@/components/editor/profile-gate';
import { Screen } from '@/components/screen';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { WorkoutBreakdown } from '@/components/workout-breakdown';
import { durationLine } from '@/constants/wod-engine';
import { Workout, archiveWorkout, getWorkout, isOwn } from '@/db/workouts';
import { useProfile } from '@/hooks/use-profile';

export default function LibraryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const { profile, refresh: refreshProfile } = useProfile();

  // A profile created from the DUPLICATE gate shows up on return.
  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile]),
  );

  useEffect(() => {
    getWorkout(db, id).then((w) => {
      setWorkout(w);
      if (!w) router.replace('/library');
    });
  }, [db, id]);

  if (!workout) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const { config } = workout;
  const own = isOwn(workout, profile?.id);

  const confirmArchive = () => {
    if (!profile) return;
    Alert.alert('Archive workout?', `${config.name} will no longer be listed. Saved sessions keep showing it.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Archive',
        style: 'destructive',
        onPress: async () => {
          await archiveWorkout(db, workout.id, profile.id);
          router.dismissTo('/library');
        },
      },
    ]);
  };

  return (
    <Screen style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <View style={styles.tags}>
              <Text style={styles.mode}>{config.mode}</Text>
              {own && <Text style={styles.mineTag}>MINE</Text>}
            </View>
            <Text style={styles.name}>{config.name}</Text>
            {durationLine(config) != null && (
              <Text style={styles.duration}>{durationLine(config)}</Text>
            )}
          </View>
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

      {/* Exercise list */}
      <ScrollView
        style={styles.exerciseList}
        contentContainerStyle={styles.exerciseListContent}
        scrollIndicatorInsets={{ right: 1 }}
      >
        <WorkoutBreakdown config={config} />
      </ScrollView>

      {/* Actions — no START here: judging starts only from workout selection */}
      <View style={styles.actions}>
        <Pressable
          onPress={() => withProfile(profile, () => router.push({ pathname: '/library/new', params: { from: workout.id } }))}
          style={({ pressed }) => [styles.actionBtn, pressed && styles.closeBtnPressed]}
        >
          <Text style={styles.actionText}>DUPLICATE</Text>
        </Pressable>
        {own && (
          <Pressable
            onPress={confirmArchive}
            style={({ pressed }) => [styles.actionBtn, styles.actionGap, pressed && styles.closeBtnPressed]}
          >
            <Text style={[styles.actionText, styles.archiveText]}>ARCHIVE</Text>
          </Pressable>
        )}
      </View>

    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    paddingHorizontal: space[6],
    paddingTop: space[5],
    paddingBottom: space[5],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
  },
  closeBtn: {
    marginLeft: space[4],
    marginTop: space['0.5'],
  },
  closeBtnPressed: {
    opacity: opacity.pressed,
  },
  closeBtnText: {
    ...text.glyph,
    color: colors.muted,
  },
  mode: {
    ...text.eyebrow,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  tags: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  mineTag: {
    ...text.micro,
    color: colors.inkDim,
    borderWidth: border.hairline,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: space[1],
    marginLeft: space[2],
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: space[6],
    paddingTop: space[3],
  },
  actionBtn: {
    flex: 1,
    borderWidth: border.hairline,
    borderColor: colors.hairlineStrong,
    paddingVertical: space['3.5'],
    alignItems: 'center',
  },
  actionGap: {
    marginLeft: space[3],
  },
  actionText: {
    ...text.label,
    color: colors.inkDim,
  },
  archiveText: {
    color: colors.accent,
  },
  name: {
    ...text.titleXl,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  duration: {
    ...text.meta,
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: space[2],
  },

  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },

  // ── Exercise list ──────────────────────────────────────────────────────────
  exerciseList: {
    flex: 1,
  },
  exerciseListContent: {
    paddingHorizontal: space[6],
    paddingVertical: space[2],
  },
});
