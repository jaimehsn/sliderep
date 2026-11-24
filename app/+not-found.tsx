import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Text } from '@/components/text';
import { Screen } from '@/components/screen';
import { colors, space, text } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found', headerShown: true }} />
      <Screen style={styles.container}>
        <Text style={styles.title}>Screen not found</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Back to home</Text>
        </Link>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  title: { ...text.input, color: colors.muted, marginBottom: space[5] },
  link: { paddingVertical: space[3] },
  linkText: { ...text.rowSm, color: colors.accent },
});
