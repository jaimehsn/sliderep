import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Floor for the bottom padding, for screens whose last element needs breathing room even with no inset. */
  minBottomPadding?: number;
};

/**
 * Root wrapper that pads for the device's safe area (status bar, notch, gesture bar). Use on every top-level screen.
 * It also shrinks above the on-screen keyboard on iOS. Android now resizes the window for the keyboard itself
 * (`adjustResize`), so padding there too counted the keyboard twice: the editor's SAVE ended up right under
 * the focused field with an empty band above the keyboard. An earlier Android build didn't resize under
 * edge-to-edge, which is why this padding was added for every platform.
 */
export function Screen({ children, style, minBottomPadding = 0 }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <View
        style={[
          styles.root,
          {
            paddingTop: insets.top,
            paddingBottom: Math.max(insets.bottom, minBottomPadding),
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
          style,
        ]}
      >
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
