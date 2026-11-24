import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { router } from 'expo-router';

import { colors, border, opacity, space, text } from '@/constants/theme';
import { Screen } from '@/components/screen';
import { useFirstRun } from '@/hooks/use-first-run';

export default function FirstRunScreen() {
  const { markDone } = useFirstRun();
  const [busy, setBusy] = useState(false);

  const createProfile = async () => {
    setBusy(true);
    await markDone();
    router.replace('/profile');
  };

  const continueAnonymous = async () => {
    setBusy(true);
    await markDone();
    router.back();
  };

  return (
    <Screen style={styles.root} minBottomPadding={24}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>WELCOME TO SLIDEREP</Text>
        <Text style={styles.subtext}>
          Create a local profile to save your sessions, or skip for now — you can always create one later.
        </Text>
        <Pressable
          disabled={busy}
          onPress={createProfile}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
        >
          <Text style={styles.primaryBtnText}>CREATE PROFILE</Text>
        </Pressable>
        <Pressable
          disabled={busy}
          onPress={continueAnonymous}
          style={({ pressed }) => [styles.skipBtn, pressed && styles.btnPressed]}
        >
          <Text style={styles.skipBtnText}>CONTINUE ANONYMOUS</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  // Scrolls only when its content doesn't fit, e.g. with the keyboard open (change responsive-review);
  // otherwise centered as before.
  scroll: {
    flex: 1,
  },
  center: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[8],
    gap: space[5],
  },
  title: {
    ...text.titleMd,
    color: colors.ink,
    textAlign: 'center',
  },
  subtext: {
    ...text.hint,
    color: colors.muted,
    textAlign: 'center',
  },
  primaryBtn: {
    borderWidth: border.strong,
    borderColor: colors.accent,
    paddingHorizontal: space.cta,
    paddingVertical: space[4],
    marginTop: space[2],
  },
  primaryBtnText: {
    ...text.cta,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  skipBtn: {
    paddingHorizontal: space[5],
    paddingVertical: 10,
  },
  skipBtnText: {
    ...text.body,
    color: colors.muted,
  },
  btnPressed: {
    opacity: opacity.pressed,
  },
});
