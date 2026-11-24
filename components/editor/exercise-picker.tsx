import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/text';

import { Screen } from '@/components/screen';
import { colors, opacity, space, text } from '@/constants/theme';
import { EXERCISE_CATEGORIES, Exercise } from '@/db/exercises';

type Props = {
  visible: boolean;
  /** The catalog (non-archived, from `useExercises()`). */
  exercises: Exercise[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
};

/**
 * Full-screen catalog picker for an editor line (change wod-editor, design
 * decision 7): a case-insensitive substring search over the names, results
 * grouped by category in the Library's order. Hardware back closes it.
 */
export function ExercisePicker({ visible, exercises, onPick, onClose }: Props) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toUpperCase();
  const matches = needle === '' ? exercises : exercises.filter((e) => e.name.toUpperCase().includes(needle));

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space[6],
    paddingTop: space[5],
    paddingBottom: space[4],
  },
  search: {
    ...text.input,
    flex: 1,
    color: colors.ink,
    paddingVertical: space[2],
  },
  closeBtn: {
    marginLeft: space[4],
  },
  closeBtnText: {
    ...text.glyph,
    color: colors.muted,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginHorizontal: space[6],
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: space[6],
    paddingBottom: space[6],
  },
  empty: {
    ...text.note,
    color: colors.muted,
    marginTop: space[5],
  },
  categoryLabel: {
    ...text.micro,
    color: colors.accent,
    textTransform: 'uppercase',
    marginTop: space[4],
    marginBottom: space['0.5'],
  },
  row: {
    paddingVertical: space['3.5'],
  },
  rowName: {
    ...text.rowMd,
    color: colors.ink,
    textTransform: 'uppercase',
  },
  separator: {
    height: 1,
    backgroundColor: colors.hairline,
  },
});
