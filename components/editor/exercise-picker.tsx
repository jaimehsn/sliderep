import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/text';

import { Screen } from '@/components/screen';
import { colors, fonts } from '@/constants/theme';
import { EXERCISE_CATEGORIES, Exercise } from '@/db/exercises';

type Props = {
  visible: boolean;
  /** The catalog (non-archived, from `useExercises()`). */
  exercises: Exercise[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
};

/** What a line asks of the picker: what to do with the pick, and with a close without one. */
type PickRequest = { onPick: (exercise: Exercise) => void; onClose: () => void };

const PickerContext = createContext<((request: PickRequest) => void) | null>(null);

/**
 * Hosts the picker over the whole editor screen, so it opens as a layer of the screen's own window and not a
 * `Modal`: on Android a `Modal` is a window of its own, which didn't follow the keyboard (the filtered list
 * stayed blank while it was open), while the screen's window resizes for it. Wrap the editor screen's content.
 */
export function ExercisePickerHost({ exercises, children }: { exercises: Exercise[]; children: ReactNode }) {
  const [request, setRequest] = useState<PickRequest | null>(null);
  const open = useCallback((next: PickRequest) => setRequest(next), []);
  return (
    <PickerContext.Provider value={open}>
      <View style={styles.host}>
        {children}
        <ExercisePicker
          visible={request != null}
          exercises={exercises}
          onClose={() => {
            request?.onClose();
            setRequest(null);
          }}
          onPick={(exercise) => {
            request?.onPick(exercise);
            setRequest(null);
          }}
        />
      </View>
    </PickerContext.Provider>
  );
}

/** Opens the picker of the enclosing `ExercisePickerHost`. */
export function useExercisePicker() {
  const open = useContext(PickerContext);
  if (!open) throw new Error('useExercisePicker outside ExercisePickerHost');
  return open;
}

/**
 * Full-screen catalog picker for an editor line (change wod-editor, design
 * decision 7): a case-insensitive substring search over the names, results
 * grouped by category in the Library's order. Hardware back closes it.
 */
function ExercisePicker({ visible, exercises, onPick, onClose }: Props) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toUpperCase();
  const matches = needle === '' ? exercises : exercises.filter((e) => e.name.toUpperCase().includes(needle));

  const close = () => {
    setQuery('');
    onClose();
  };

  // Hardware back closes the picker, not the editor.
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setQuery('');
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Screen style={styles.root} minBottomPadding={24}>
        <View style={styles.header}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="SEARCH EXERCISE"
            placeholderTextColor={colors.mutedDim}
            autoCapitalize="characters"
            autoCorrect={false}
            style={styles.search}
          />
          <Pressable
            onPress={close}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            hitSlop={12}
          >
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        >
          {matches.length === 0 && <Text style={styles.empty}>No exercise matches “{query.trim()}”</Text>}
          {EXERCISE_CATEGORIES.map((category) => {
            const group = matches.filter((e) => e.category === category);
            if (group.length === 0) return null;
            return (
              <View key={category}>
                <Text style={styles.categoryLabel}>{category}</Text>
                {group.map((exercise, i) => (
                  <View key={exercise.id}>
                    <Pressable
                      onPress={() => {
                        setQuery('');
                        onPick(exercise);
                      }}
                      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                    >
                      <Text style={styles.rowName}>{exercise.name}</Text>
                    </Pressable>
                    {i < group.length - 1 && <View style={styles.separator} />}
                  </View>
                ))}
              </View>
            );
          })}
        </ScrollView>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  search: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.ink,
    letterSpacing: 1,
    paddingVertical: 8,
  },
  closeBtn: {
    marginLeft: 16,
  },
  closeBtnText: {
    fontFamily: fonts.ui,
    fontSize: 18,
    color: colors.muted,
    lineHeight: 22,
  },
  pressed: {
    opacity: 0.4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: 24,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  empty: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1,
    marginTop: 20,
  },
  categoryLabel: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.accent,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 2,
  },
  row: {
    paddingVertical: 14,
  },
  rowName: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  separator: {
    height: 1,
    backgroundColor: colors.hairline,
  },
});
