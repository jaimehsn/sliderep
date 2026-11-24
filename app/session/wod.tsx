import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';

import { Screen } from '@/components/screen';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { isOwn } from '@/db/workouts';
import { useProfile } from '@/hooks/use-profile';
import { useSession } from '@/hooks/use-session';
import { useWorkouts } from '@/hooks/use-workouts';

export default function SelectWodScreen() {
  const { workouts, loaded, refresh: refreshWorkouts } = useWorkouts();
  const { profile, refresh: refreshProfile } = useProfile();
  useFocusEffect(
    useCallback(() => {
      refreshWorkouts();
      refreshProfile();
    }, [refreshWorkouts, refreshProfile]),
  );
  const { setWorkout } = useSession();

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <Screen style={styles.root} minBottomPadding={24}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>SELECT WORKOUT</Text>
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

      {/* WOD list */}
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} scrollIndicatorInsets={{ right: 1 }}>
        {workouts.map((workout, i) => {
          const { config } = workout;
          return (
            <View key={workout.id}>
              <Pressable
                onPress={() => {
                  setWorkout(workout);
                  router.push('/session/setup');
                }}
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

  // ── WOD list ───────────────────────────────────────────────────────────────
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
  separator: {
    height: 1,
    backgroundColor: colors.hairline,
  },

  // ── Dividers ───────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },

  // ── New WOD button ─────────────────────────────────────────────────────────
});
