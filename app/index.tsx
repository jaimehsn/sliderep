import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';

import { Screen } from '@/components/screen';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { useProfile } from '@/hooks/use-profile';
import { useFirstRun } from '@/hooks/use-first-run';

export default function HubScreen() {
  const { profile, loaded: profileLoaded, refresh: refreshProfile } = useProfile();
  const { done: firstRunDone, loaded: firstRunLoaded, markDone } = useFirstRun();
  // Pushed at most once per launch: this screen's first-run state goes stale
  // while the prompt covers it, so it can't tell on its own that the prompt
  // was already shown (and left by hardware back) this launch.
  const promptedRef = useRef(false);

  // Profile may have been created/deleted on another screen while this one
  // was covered.
  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile]),
  );

  useEffect(() => {
    if (!firstRunLoaded || !profileLoaded || firstRunDone) return;
    if (profile) {
      // Pre-existing profile (e.g. created before this flag existed), or one
      // just created from the prompt while our flag copy was stale — nothing
      // to prompt for, just (re)set the flag silently; it's idempotent.
      markDone();
      return;
    }
    if (promptedRef.current) return;
    promptedRef.current = true;
    router.push('/first-run');
  }, [firstRunLoaded, profileLoaded, firstRunDone, profile, markDone]);

  if (!profileLoaded || !firstRunLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <Screen style={styles.root} minBottomPadding={24}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.appName}>sliderep</Text>
            <Text style={styles.subtitle}>judge a workout</Text>
          </View>
          <Pressable
            onPress={() => router.push(profile ? '/my-qr' : '/profile')}
            style={({ pressed }) => [styles.qrBtn, pressed && styles.qrBtnPressed]}
          >
            <Text style={styles.qrBtnText}>{profile ? 'MY QR' : 'PROFILE'}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Start a session */}
      <View style={styles.center}>
        <Pressable
          onPress={() => router.push('/session/wod')}
          style={({ pressed }) => [styles.selectBtn, pressed && styles.selectBtnPressed]}
        >
          <Text style={styles.selectBtnText}>NEW SESSION</Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      {/* Hub sections */}
      <View style={styles.sections}>
        <Pressable
          style={({ pressed }) => [styles.sectionBtn, pressed && styles.sectionBtnPressed]}
          onPress={() => router.push('/history')}
        >
          <Text style={styles.sectionLabel}>HISTORY</Text>
          <Text style={styles.sectionSub}>your sessions</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.sectionBtn, pressed && styles.sectionBtnPressed]}
          onPress={() => router.push('/library')}
        >
          <Text style={styles.sectionLabel}>LIBRARY</Text>
          <Text style={styles.sectionSub}>wods & exercises</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.sectionBtn, pressed && styles.sectionBtnPressed]}
          onPress={() => router.push('/settings')}
        >
          <Text style={styles.sectionLabel}>SETTINGS</Text>
          <Text style={styles.sectionSub}>profile & version</Text>
        </Pressable>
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
  qrBtn: {
    borderWidth: border.hairline,
    borderColor: colors.hairlineStrong,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    marginTop: space['0.5'],
  },
  qrBtnPressed: {
    opacity: opacity.pressed,
  },
  qrBtnText: {
    ...text.caption,
    color: colors.inkDim,
  },
  // The wordmark: always lowercase, Outfit Light, 0.04 em of tracking.
  appName: {
    ...text.wordmark,
    color: colors.ink,
  },
  subtitle: {
    ...text.caption,
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: space[1],
  },

  // ── Dividers ───────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },

  // ── Start a session ────────────────────────────────────────────────────────
  center: {
    paddingVertical: space[8],
    alignItems: 'center',
  },
  selectBtn: {
    borderWidth: border.strong,
    borderColor: colors.accent,
    paddingHorizontal: space.cta,
    paddingVertical: space[4],
  },
  selectBtnPressed: {
    opacity: opacity.pressed,
  },
  selectBtnText: {
    ...text.cta,
    color: colors.accent,
    textTransform: 'uppercase',
  },

  // ── Hub sections ───────────────────────────────────────────────────────────
  sections: {
    flex: 1,
  },
  sectionBtn: {
    paddingHorizontal: space[6],
    paddingVertical: space[5],
  },
  sectionBtnPressed: {
    opacity: opacity.pressed,
  },
  sectionLabel: {
    ...text.rowSm,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  sectionSub: {
    ...text.micro,
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: space['0.5'],
  },
});
