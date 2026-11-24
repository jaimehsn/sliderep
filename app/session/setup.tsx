import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router } from 'expo-router';

import { Screen } from '@/components/screen';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { ScanPerson, ScannedPerson } from '@/components/session/scan-person';
import { useProfile } from '@/hooks/use-profile';
import { useSession } from '@/hooks/use-session';

type Role = 'judge' | 'judged';
type Phase = 'role' | 'scan' | 'skipBanner' | 'noProfileBanner';

export default function SessionSetupScreen() {
  const [phase, setPhase] = useState<Phase>('role');
  const [role, setRole] = useState<Role | null>(null);
  const { profile, loaded: profileLoaded } = useProfile();
  const { workout, setSetup } = useSession();

  // Only reachable from the picker, which writes `workout` first; never fall
  // back to some other workout.
  useEffect(() => {
    if (!workout) {
      router.replace('/session/wod');
    }
  }, [workout]);

  // Wait for the profile too: the no-profile warning must not fire on a fast
  // tap before the query resolves.
  if (!profileLoaded || !workout) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const { config } = workout;

  function navigateToRun(person: ScannedPerson | null) {
    setSetup({
      role: role as Role,
      otherId: person?.id ?? null,
      otherAlias: person?.alias ?? null,
    });
    router.replace('/session/run');
  }

  function handleScanDone(person: ScannedPerson | null) {
    if (role === 'judge' && person === null) {
      setPhase('skipBanner');
      return;
    }
    navigateToRun(person);
  }

  const showBack = phase !== 'role';

  return (
    <Screen style={styles.root} minBottomPadding={24}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.mode}>{config.mode}</Text>
            <Text style={styles.name}>{config.name}</Text>
          </View>
          {showBack ? (
            <Pressable
              onPress={() => setPhase('role')}
              style={({ pressed }) => [styles.backLink, pressed && styles.btnPressed]}
            >
              <Text style={styles.backLinkText}>‹ ROLE</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.btnPressed]}
              hitSlop={12}
            >
              <Text style={styles.closeBtnText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      {phase === 'role' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>CHOOSE YOUR ROLE</Text>
          <Pressable
            style={({ pressed }) => [styles.roleBtn, pressed && styles.btnPressed]}
            onPress={() => { setRole('judge'); setPhase('scan'); }}
          >
            <Text style={styles.roleBtnText}>I&rsquo;LL JUDGE</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.roleBtn, pressed && styles.btnPressed]}
            onPress={() => { setRole('judged'); setPhase(profile == null ? 'noProfileBanner' : 'scan'); }}
          >
            <Text style={styles.roleBtnText}>I&rsquo;LL BE JUDGED</Text>
          </Pressable>
        </ScrollView>
      )}

      {phase === 'scan' && (
        <ScanPerson
          title={role === 'judged' ? 'WHO IS JUDGING YOU?' : 'WHO ARE YOU JUDGING?'}
          onDone={handleScanDone}
          selfId={profile?.id ?? null}
        />
      )}

      {/* Two "won't be saved" warnings: judge + skip (anonymous athlete), and
          judged without a local profile (no registered athlete to save for). */}
      {(phase === 'skipBanner' || phase === 'noProfileBanner') && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>THIS SESSION WON&rsquo;T BE SAVED</Text>
          <Text style={styles.subtext}>
            {phase === 'skipBanner'
              ? 'Judging anonymously — nothing is kept after you finish.'
              : 'You have no profile — nothing is kept after you finish.'}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.roleBtn, pressed && styles.btnPressed]}
            onPress={() => (phase === 'skipBanner' ? navigateToRun(null) : setPhase('scan'))}
          >
            <Text style={styles.roleBtnText}>CONTINUE</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.skipBtn, pressed && styles.btnPressed]}
            onPress={() => setPhase(phase === 'skipBanner' ? 'scan' : 'role')}
          >
            <Text style={styles.skipBtnText}>GO BACK</Text>
          </Pressable>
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  // Takes the row's free width so a long name wraps instead of pushing the exit off screen.
  headerText: {
    flex: 1,
  },
  mode: {
    ...text.eyebrow,
    color: colors.accent,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  name: {
    ...text.titleXl,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  closeBtn: {
    marginLeft: space[4],
    marginTop: space['0.5'],
  },
  closeBtnText: {
    ...text.glyph,
    color: colors.muted,
  },
  backLink: {
    marginLeft: space[4],
    marginTop: space[1],
    paddingVertical: space[1],
  },
  backLinkText: {
    ...text.note,
    color: colors.muted,
  },
  btnPressed: {
    opacity: opacity.pressed,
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
  roleBtn: {
    borderWidth: border.strong,
    borderColor: colors.accent,
    paddingHorizontal: space.cta,
    paddingVertical: space[4],
  },
  roleBtnText: {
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
});
