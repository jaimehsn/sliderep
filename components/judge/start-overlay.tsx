import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { router } from 'expo-router';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { WorkoutBreakdown } from '@/components/workout-breakdown';
import { WodConfig, durationLine } from '@/constants/wod-engine';
import { useSoundCue } from '@/hooks/use-sound-cue';

type Props = {
  config: WodConfig;
  athleteAlias?: string | null;
  role?: 'judge' | 'judged';
  onDone: () => void;
};

export function StartOverlay({ config, athleteAlias, role = 'judge', onDone }: Props) {
  const judgingLabel = role === 'judged'
    ? (athleteAlias ? `Judged by ${athleteAlias}` : 'Judged by anonymous')
    : (athleteAlias ? `Judging ${athleteAlias}` : 'Judging anonymous');
  const [phase, setPhase] = useState<'ready' | 'countdown'>('ready');
  const [count, setCount] = useState(10);
  const onDoneRef = useRef(onDone);
  const playTick = useSoundCue(require('@/assets/sounds/tick.wav'));
  const playGo = useSoundCue(require('@/assets/sounds/go.wav'));

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    const id = setInterval(() => setCount((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (count > 0) playTick();
    else playGo();
  }, [phase, count, playTick, playGo]);

  useEffect(() => {
    if (phase !== 'countdown' || count > 0) return;
    const id = setTimeout(() => onDoneRef.current(), 500);
    return () => clearTimeout(id);
  }, [phase, count]);

  if (phase === 'countdown') {
    return (
      <View style={styles.root}>
        <View style={styles.countdownHeader}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.mode}>{config.mode}</Text>
              <Text style={styles.name}>{config.name}</Text>
              <Text style={styles.judging}>{judgingLabel}</Text>
            </View>
          </View>
        </View>
        <View style={styles.countdownCenter}>
          <Text style={styles.countdownNumber}>{count === 0 ? 'GO!' : count}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* WOD header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.mode}>{config.mode}</Text>
            <Text style={styles.name}>{config.name}</Text>
            {durationLine(config) != null && (
              <Text style={styles.duration}>{durationLine(config)}</Text>
            )}
            <Text style={styles.judging}>{judgingLabel}</Text>
          </View>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
            hitSlop={12}
          >
            <Text style={styles.backBtnText}>✕</Text>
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

      <View style={styles.divider} />

      {/* Start button */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
          onPress={() => setPhase('countdown')}
        >
          <Text style={styles.btnText}>START</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // ── Ready: header ──────────────────────────────────────────────────────────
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
  backBtn: {
    marginLeft: space[4],
    marginTop: space['0.5'],
  },
  backBtnPressed: {
    opacity: opacity.pressed,
  },
  backBtnText: {
    ...text.glyph,
    color: colors.muted,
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
  duration: {
    ...text.meta,
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: space[2],
  },
  judging: {
    ...text.note,
    color: colors.muted,
    marginTop: space[2],
  },

  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },

  // ── Ready: exercise list ───────────────────────────────────────────────────
  exerciseList: {
    flex: 1,
  },
  exerciseListContent: {
    paddingHorizontal: space[6],
    paddingVertical: space[2],
  },

  // ── Ready: footer button ───────────────────────────────────────────────────
  footer: {
    paddingHorizontal: space[6],
    paddingVertical: space[6],
    alignItems: 'center',
  },
  btn: {
    borderWidth: border.strong,
    borderColor: colors.accent,
    paddingHorizontal: space.cta,
    paddingVertical: space[4],
  },
  btnPressed: {
    opacity: opacity.pressed,
  },
  btnText: {
    ...text.cta,
    color: colors.accent,
    textTransform: 'uppercase',
  },

  // ── Countdown ──────────────────────────────────────────────────────────────
  countdownHeader: {
    paddingHorizontal: space[6],
    paddingTop: space[5],
    paddingBottom: space[5],
  },
  countdownCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownNumber: {
    ...text.numCountdown,
    color: colors.ink,
  },
});
