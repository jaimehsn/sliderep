import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';

import { withProfile } from '@/components/editor/profile-gate';
import { Screen } from '@/components/screen';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { EXERCISE_CATEGORIES } from '@/db/exercises';
import { isOwn } from '@/db/workouts';
import { useExercises } from '@/hooks/use-exercises';
import { useProfile } from '@/hooks/use-profile';
import { useWorkouts } from '@/hooks/use-workouts';

export default function LibraryIndexScreen() {
  const { workouts, loaded: workoutsLoaded, refresh: refreshWorkouts } = useWorkouts();
  const { profile, refresh: refreshProfile } = useProfile();
  useFocusEffect(
    useCallback(() => {
      refreshWorkouts();
      refreshProfile();
    }, [refreshWorkouts, refreshProfile]),
  );
  const { exercises, loaded: exercisesLoaded } = useExercises();

  if (!workoutsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <Screen style={styles.root} minBottomPadding={24}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>LIBRARY</Text>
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

      {/* Workouts */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        scrollIndicatorInsets={{ right: 1 }}
      >
        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>WORKOUTS</Text>
          <Pressable
            onPress={() => withProfile(profile, () => router.push('/library/new'))}
            style={({ pressed }) => [styles.newBtn, pressed && styles.cardPressed]}
            hitSlop={8}
          >
            <Text style={styles.newBtnText}>+ NEW</Text>
          </Pressable>
        </View>
        {workouts.map((workout, i) => {
          const { id, config } = workout;
          return (
            <View key={id}>
              <Pressable
                onPress={() => router.push({ pathname: '/library/[id]', params: { id } })}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              >
                <View style={styles.cardBody}>
                  <View style={styles.cardTags}>
                    <Text style={styles.cardMode}>{config.mode}</Text>
                    {isOwn(workout, profile?.id) && <Text style={styles.mineTag}>MINE</Text>}
                  </View>
                  <Text style={styles.cardName}>{config.name}</Text>
                  <Text style={styles.cardDesc}>{config.description}</Text>
                </View>
                <Text style={styles.cardArrow}>›</Text>
              </Pressable>
              {i < workouts.length - 1 && <View style={styles.separator} />}
            </View>
          );
        })}

        {exercisesLoaded && (
          <>
            <Text style={[styles.sectionLabel, styles.exercisesLabel]}>EXERCISES</Text>
            {EXERCISE_CATEGORIES.map((category) => {
              const group = exercises.filter((e) => e.category === category);
              if (group.length === 0) return null;
              return (
                <View key={category}>
                  <Text style={styles.categoryLabel}>{category}</Text>
                  {group.map((exercise, i) => (
                    <View key={exercise.id}>
                      <View style={styles.exerciseRow}>
                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                      </View>
                      {i < group.length - 1 && <View style={styles.separator} />}
                    </View>
                  ))}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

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

  // ── Dividers ───────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },

  // ── Lists ──────────────────────────────────────────────────────────────────
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: space[6],
    paddingTop: space[5],
  },
  sectionLabel: {
    ...text.eyebrow,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: space[1],
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newBtn: {
    borderWidth: border.hairline,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
  },
  newBtnText: {
    ...text.caption,
    color: colors.inkDim,
  },
  cardTags: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space[1],
  },
  mineTag: {
    ...text.micro,
    color: colors.inkDim,
    borderWidth: border.hairline,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: space[1],
    marginLeft: space[2],
  },
    exercisesLabel: {
    marginTop: 24,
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
  cardArrow: {
    ...text.arrow,
    color: colors.mutedDim,
    marginLeft: space[4],
  },
  categoryLabel: {
    ...text.micro,
    color: colors.accent,
    textTransform: 'uppercase',
    marginTop: space[4],
    marginBottom: space['0.5'],
  },
  exerciseRow: {
    paddingVertical: space['3.5'],
  },
  exerciseName: {
    ...text.rowMd,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  separator: {
    height: 1,
    backgroundColor: colors.hairline,
  },
});
