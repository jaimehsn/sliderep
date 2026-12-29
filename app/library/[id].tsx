import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { withProfile } from '@/components/editor/profile-gate';
import { Screen } from '@/components/screen';
import { colors, fonts } from '@/constants/theme';
import { WorkoutBreakdown } from '@/components/workout-breakdown';
import { durationLine } from '@/constants/wod-engine';
import { Workout, archiveWorkout, deleteWorkout, getWorkout, isOwn } from '@/db/workouts';
import { StoredSession, getWorkoutSessions } from '@/db/sessions';
import { PreviousResults } from '@/components/library/previous-results';
import { useProfile } from '@/hooks/use-profile';

export default function LibraryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [usage, setUsage] = useState<{ own: StoredSession[]; foreignCount: number } | null>(null);
  const { profile, loaded: profileLoaded, refresh: refreshProfile } = useProfile();

  // A profile created from the DUPLICATE gate shows up on return.
  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile]),
  );

  // Change workout-lifecycle: the workout and its sessions reload on every focus,
  // so coming back from EDIT, from judging it or from deleting a session in
  // History shows the current content and the current actions.
  useFocusEffect(
    useCallback(() => {
      if (!profileLoaded) return;
      let cancelled = false;
      (async () => {
        const w = await getWorkout(db, id);
        if (cancelled) return;
        setWorkout(w);
        if (!w) {
          router.replace('/library');
          return;
        }
        const sessions = await getWorkoutSessions(db, w.id, profile?.id ?? null);
        if (!cancelled) setUsage(sessions);
      })();
      return () => {
        cancelled = true;
      };
    }, [db, id, profileLoaded, profile]),
  );

  if (!workout) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const { config } = workout;
  const own = isOwn(workout, profile?.id);
  // Until usage has loaded, only the actions every workout has are shown, so
  // EDIT never flashes on a used workout.
  const used = usage == null ? null : usage.own.length + usage.foreignCount > 0;
  const editable = own && used === false;
  const archivable = own && used === true;

  const inUse = () => Alert.alert('Workout in use', 'It was used in a session and can no longer be edited or deleted.');

  const confirmDelete = () => {
    if (!profile) return;
    Alert.alert('Delete workout?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (await deleteWorkout(db, workout.id, profile.id)) router.dismissTo('/library');
          else inUse();
        },
      },
    ]);
  };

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

      {usage != null && used && <PreviousResults config={config} own={usage.own} foreignCount={usage.foreignCount} />}

      {/* Change start-from-library: START enters the session flow with this workout. */}
      <View style={styles.startRow}>
        <Pressable
          onPress={() => router.push({ pathname: '/session/setup', params: { wodId: workout.id } })}
          style={({ pressed }) => [styles.startBtn, pressed && styles.startBtnPressed]}
        >
          <Text style={styles.startBtnText}>START</Text>
        </Pressable>
      </View>

      {/* Actions (change workout-lifecycle): EDIT and DELETE while an own workout is unused, ARCHIVE once used. */}
      <View style={styles.actions}>
        {editable && (
          <Pressable
            onPress={() => router.push({ pathname: '/library/new', params: { edit: workout.id } })}
            style={({ pressed }) => [styles.actionBtn, styles.actionGapRight, pressed && styles.closeBtnPressed]}
          >
            <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit>EDIT</Text>
          </Pressable>
        )}
        <Pressable
          onPress={() => withProfile(profile, () => router.push({ pathname: '/library/new', params: { from: workout.id } }))}
          style={({ pressed }) => [styles.actionBtn, pressed && styles.closeBtnPressed]}
        >
          <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit>DUPLICATE</Text>
        </Pressable>
        {editable && (
          <Pressable
            onPress={confirmDelete}
            style={({ pressed }) => [styles.actionBtn, styles.actionGap, pressed && styles.closeBtnPressed]}
          >
            <Text style={[styles.actionText, styles.archiveText]} numberOfLines={1} adjustsFontSizeToFit>DELETE</Text>
          </Pressable>
        )}
        {archivable && (
          <Pressable
            onPress={confirmArchive}
            style={({ pressed }) => [styles.actionBtn, styles.actionGap, pressed && styles.closeBtnPressed]}
          >
            <Text style={[styles.actionText, styles.archiveText]} numberOfLines={1} adjustsFontSizeToFit>ARCHIVE</Text>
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
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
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
    marginLeft: 16,
    marginTop: 2,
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
  mode: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.accent,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  tags: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  mineTag: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.inkDim,
    letterSpacing: 2,
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: 4,
    marginLeft: 8,
  },
  // Same look as the hub's NEW SESSION (selectBtn), full width.
  startRow: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  startBtn: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startBtnPressed: {
    opacity: 0.55,
  },
  startBtnText: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.accent,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionGap: {
    marginLeft: 12,
  },
  actionGapRight: {
    marginRight: 12,
  },
  actionText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.inkDim,
    letterSpacing: 2,
  },
  archiveText: {
    color: colors.accent,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 42,
    color: colors.ink,
    letterSpacing: 3,
    textTransform: 'uppercase',
    lineHeight: 42,
  },
  duration: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 8,
  },

  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: 24,
  },

  // ── Exercise list ──────────────────────────────────────────────────────────
  exerciseList: {
    flex: 1,
  },
  exerciseListContent: {
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
});
