import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/text';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { colors, border, opacity, space, text } from '@/constants/theme';
import { Screen } from '@/components/screen';
import { useProfile } from '@/hooks/use-profile';
import { MAX_ALIAS_LENGTH, createProfile, deleteProfile, isValidAlias, updateAlias } from '@/db/profile';

export default function ProfileScreen() {
  const db = useSQLiteContext();
  const { profile, loaded, refresh } = useProfile();
  const [aliasInput, setAliasInput] = useState('');
  const [editedAlias, setEditedAlias] = useState<string | null>(null);

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const handleCreate = async () => {
    const trimmed = aliasInput.trim();
    if (!isValidAlias(trimmed)) return;
    await createProfile(db, trimmed);
    setAliasInput('');
    await refresh();
  };

  const handleSave = async () => {
    if (!profile) return;
    const trimmed = (editedAlias ?? '').trim();
    if (!isValidAlias(trimmed) || trimmed === profile.alias) return;
    await updateAlias(db, profile.id, trimmed);
    setEditedAlias(null);
    await refresh();
  };

  const handleDelete = () => {
    if (!profile) return;
    Alert.alert(
      'Delete profile?',
      'Your own sessions and workouts will be deleted. Sessions you judged for others stay on this phone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteProfile(db, profile.id);
            await refresh();
          },
        },
      ],
    );
  };

  const aliasValue = editedAlias ?? profile?.alias ?? '';
  const canSave = profile != null && editedAlias != null && isValidAlias(editedAlias) && editedAlias.trim() !== profile.alias;
  const canCreate = isValidAlias(aliasInput);
  // Android's maxLength also cuts text set from code, so an alias saved before the limit gets no maxLength
  // and shows in full; it only changes if the owner edits and saves it (change responsive-review).
  const editMaxLength = profile != null && profile.alias.length <= MAX_ALIAS_LENGTH ? MAX_ALIAS_LENGTH : undefined;

  return (
    <Screen style={styles.root} minBottomPadding={24}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => pressed && styles.backBtnPressed}
          hitSlop={12}
        >
          <Text style={styles.backBtnText}>✕</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
        {profile == null ? (
          <>
            <Text style={styles.title}>CREATE PROFILE</Text>
            <TextInput
              style={styles.input}
              value={aliasInput}
              onChangeText={setAliasInput}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              maxLength={MAX_ALIAS_LENGTH}
            />
            <Pressable
              onPress={handleCreate}
              disabled={!canCreate}
              style={({ pressed }) => [
                styles.primaryBtn,
                !canCreate && styles.btnDisabled,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>CREATE</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.title}>PROFILE</Text>
            <TextInput
              style={styles.input}
              value={aliasValue}
              onChangeText={setEditedAlias}
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              maxLength={editMaxLength}
            />
            <Pressable
              onPress={handleSave}
              disabled={!canSave}
              style={({ pressed }) => [
                styles.primaryBtn,
                !canSave && styles.btnDisabled,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>SAVE</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/my-qr')}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.btnPressed]}
            >
              <Text style={styles.secondaryBtnText}>VIEW MY QR</Text>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [styles.deleteBtn, pressed && styles.btnPressed]}
            >
              <Text style={styles.deleteBtnText}>DELETE PROFILE</Text>
            </Pressable>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: space[6],
    paddingTop: space[5],
  },
  backBtnPressed: {
    opacity: opacity.pressed,
  },
  backBtnText: {
    ...text.glyph,
    color: colors.muted,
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
    gap: space[4],
  },
  title: {
    ...text.titleMd,
    color: colors.ink,
    textAlign: 'center',
    marginBottom: space[2],
  },
  input: {
    ...text.input,
    color: colors.ink,
    borderBottomWidth: border.hairline,
    borderBottomColor: colors.hairlineStrong,
    paddingVertical: space[2],
    paddingHorizontal: space[1],
    minWidth: 220,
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
  secondaryBtn: {
    paddingHorizontal: space[5],
    paddingVertical: 10,
  },
  secondaryBtnText: {
    ...text.body,
    color: colors.muted,
  },
  deleteBtn: {
    paddingHorizontal: space[5],
    paddingVertical: 10,
  },
  deleteBtnText: {
    ...text.body,
    color: colors.accent,
  },
  btnDisabled: {
    opacity: opacity.disabled,
  },
  btnPressed: {
    opacity: opacity.pressed,
  },
});
