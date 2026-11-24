import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/text';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors, border, opacity, space, text } from '@/constants/theme';
import { parseQrPayload } from '@/constants/profile';

export type ScannedPerson = { id: string; alias: string };

type Props = {
  title: string;
  onDone: (person: ScannedPerson | null) => void;
  /** This device's own athlete id, to block scanning your own QR. `null`/`undefined` when there's no local profile yet — nothing to block against. */
  selfId?: string | null;
};

/** Session-setup step: scan the other person's "My QR", or skip and stay anonymous. */
export function ScanPerson({ title, onDone, selfId }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [selfError, setSelfError] = useState(false);
  const lockedRef = useRef(false);

  const startScan = async () => {
    setSelfError(false);
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) return;
    }
    lockedRef.current = false;
    setScanning(true);
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (lockedRef.current) return;
    const payload = parseQrPayload(data);
    if (!payload) return; // not a SlideRep QR — keep scanning, no fuss
    if (selfId != null && payload.athleteId === selfId) {
      setSelfError(true);
      return;
    }
    lockedRef.current = true;
    onDone({ id: payload.athleteId, alias: payload.alias });
  };

  if (scanning) {
    return (
      <View style={styles.root}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={handleBarcodeScanned}
        />
        {selfError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>That&rsquo;s your own QR — scan the other person&rsquo;s instead</Text>
          </View>
        )}
        <Pressable
          onPress={() => setScanning(false)}
          style={({ pressed }) => [styles.cancelBtn, pressed && styles.btnPressed]}
        >
          <Text style={styles.cancelText}>CANCEL</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{title}</Text>
      {permission != null && !permission.granted && !permission.canAskAgain && (
        <Text style={styles.hint}>Camera access was denied — you can still continue anonymously.</Text>
      )}
      <Pressable
        style={({ pressed }) => [styles.scanBtn, pressed && styles.btnPressed]}
        onPress={startScan}
      >
        <Text style={styles.scanBtnText}>SCAN QR</Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [styles.skipBtn, pressed && styles.btnPressed]}
        onPress={() => onDone(null)}
      >
        <Text style={styles.skipBtnText}>SKIP — ANONYMOUS</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  // The choice view scrolls only when it doesn't fit (change responsive-review); the camera view doesn't.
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
  hint: {
    ...text.hint,
    color: colors.muted,
    textAlign: 'center',
  },
  scanBtn: {
    borderWidth: border.strong,
    borderColor: colors.accent,
    paddingHorizontal: space.cta,
    paddingVertical: space[4],
  },
  scanBtnText: {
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
  camera: {
    flex: 1,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 100,
    left: 24,
    right: 24,
    backgroundColor: `${colors.accent}dd`,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  errorText: {
    ...text.data,
    color: colors.ink,
    textAlign: 'center',
  },
  cancelBtn: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    paddingHorizontal: space[6],
    paddingVertical: space[3],
  },
  cancelText: {
    ...text.body,
    color: colors.ink,
  },
});
