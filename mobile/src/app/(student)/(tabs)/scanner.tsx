import { Feather } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../../theme';
import { useTabBarSpace } from '../../../theme/tabBar';
import { useScannerViewModel } from '../../../viewmodels/useScannerViewModel';

const FRAME = 280;

/** Ligne de balayage animée de haut en bas. */
function ScanLine() {
  const [y] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [y]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.scanLine,
        { transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [22, FRAME - 26] }) }] },
      ]}
    />
  );
}

/** Coins bleus du viseur. */
function Corners() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 24 }]} />
      <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 24 }]} />
      <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 24 }]} />
      <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 24 }]} />
    </View>
  );
}


export default function StudentScanner() {
  const vm = useScannerViewModel();
  const [permission, requestPermission] = useCameraPermissions();
  // La caméra n'est montée que lorsque l'onglet est visible (libère la caméra sur Android).
  const focused = useIsFocused();
  const tabBarSpace = useTabBarSpace();
  const { resume } = vm;

  useFocusEffect(
    useCallback(() => {
      resume();
    }, [resume]),
  );

  return (
    <SafeAreaView style={[styles.safe, { paddingBottom: tabBarSpace }]} edges={['top']}>
      <View style={styles.frame}>
        {!permission ? (
          <ActivityIndicator color="#fff" />
        ) : permission.granted ? (
          focused ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={vm.torch}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => vm.handleCode(data)}
            />
          ) : null
        ) : (
          // Sans autorisation, la caméra ne peut pas s'afficher : le cadre propose de l'autoriser.
          <Pressable
            onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
            accessibilityRole="button"
            style={styles.permission}
          >
            <Feather name="camera-off" size={30} color="rgba(255,255,255,0.85)" />
            <Text style={styles.permissionText}>
              {permission.canAskAgain ? 'Autoriser la caméra' : 'Activer la caméra dans les réglages'}
            </Text>
          </Pressable>
        )}
        <Corners />
        {permission?.granted ? <ScanLine /> : null}
      </View>

      {/* Retour visuel uniquement si le code lu n'est pas une étiquette SJI FIX. */}
      <Text style={styles.error} accessibilityLiveRegion="polite">
        {vm.error ?? ' '}
      </Text>

      <Pressable
        onPress={vm.toggleTorch}
        disabled={!permission?.granted}
        accessibilityRole="button"
        accessibilityLabel={vm.torch ? 'Éteindre la lampe' : 'Allumer la lampe'}
        accessibilityState={{ selected: vm.torch, disabled: !permission?.granted }}
        style={({ pressed }) => [
          styles.torch,
          vm.torch && styles.torchOn,
          !permission?.granted && { opacity: 0.4 },
          pressed && { opacity: 0.8 },
        ]}
      >
        <Feather name={vm.torch ? 'zap' : 'zap-off'} size={26} color={vm.torch ? colors.navy : '#fff'} />
      </Pressable>
    </SafeAreaView>
  );
}


const DARK = '#0E1B2E';

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: DARK, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 20 },
  frame: {
    width: FRAME,
    height: FRAME,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: { position: 'absolute', width: 52, height: 52, borderColor: '#5B8CFF' },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#5B8CFF',
    shadowColor: '#5B8CFF',
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  permission: { alignItems: 'center', gap: 12, padding: 24 },
  permissionText: { fontFamily: fonts.semibold, fontSize: 14, color: '#fff', textAlign: 'center' },
  error: {
    minHeight: 38,
    maxWidth: FRAME + 40,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: '#FCA5A5',
    textAlign: 'center',
  },
  torch: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  torchOn: { backgroundColor: '#FDE68A', borderColor: '#FDE68A' },
});
