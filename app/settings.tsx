import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router, useFocusEffect } from 'expo-router';
import Constants from 'expo-constants';

import { Screen } from '@/components/screen';
import { colors, opacity, space, text } from '@/constants/theme';
import { useProfile } from '@/hooks/use-profile';

export default function SettingsScreen() {
  const { profile, loaded: profileLoaded, refresh: refreshProfile } = useProfile();

  // Reflect alias edits / create / delete made on /profile.
  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile]),
  );

  if (!profileLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <Screen style={styles.root} minBottomPadding={24}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>SETTINGS</Text>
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

      {/* Settings rows */}
      <ScrollView style={styles.sections}>
        <Pressable
          style={({ pressed }) => [styles.sectionBtn, pressed && styles.sectionBtnPressed]}
          onPress={() => router.push('/profile')}
        >
          <Text style={styles.sectionLabel}>PROFILE</Text>
          <Text style={styles.sectionSub}>{profile ? `· ${profile.alias}` : 'no profile yet'}</Text>
        </Pressable>

        <View style={styles.sectionBtn}>
          <Text style={styles.sectionLabel}>VERSION</Text>
          <Text style={styles.sectionSub}>v{Constants.expoConfig?.version ?? '—'}</Text>
        </View>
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

  // ── Settings rows ──────────────────────────────────────────────────────────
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
