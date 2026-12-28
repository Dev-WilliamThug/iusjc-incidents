
import { Feather } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../../theme';
import { useTabBarSpace } from '../../../theme/tabBar';
import { useTechnicianScannerViewModel } from '../../../viewmodels/useTechnicianScannerViewModel';

const FRAME = 280;
const DARK = '#0E1B2E';

function ScanLine() {
  const [y] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(y, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(y, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [y]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.scanLine,
        {
          transform: [
            {
              translateY: y.interpolate({
                inputRange: [0, 1],
                outputRange: [22, FRAME - 26],
              }),
            },
          ],
        },
      ]}
    />
  );
}

function Corners() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
    </View>
  );
}

export default function TechnicianScanner() {
  const vm = useTechnicianScannerViewModel();
  const [permission, requestPermission] = useCameraPermissions();
  const focused = useIsFocused();
  const tabBarSpace = useTabBarSpace();

  useFocusEffect(
    useCallback(() => {
      vm.resume();
    }, [vm.resume]),
  );

  return (
    <SafeAreaView
      style={[styles.safe, { paddingBottom: tabBarSpace }]}
      edges={['top']}
    >
      <Text style={styles.title}>Scanner QR Code</Text>
      <Text style={styles.subtitle}>
        Scannez une salle ou un équipement pour consulter ses informations.
      </Text>

      <View style={styles.frame}>
        {!permission ? (
          <ActivityIndicator color="#fff" />
        ) : permission.granted ? (
          focused && !vm.result ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={vm.torch}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => vm.handleCode(data)}
            />
          ) : null
        ) : (
          <Pressable
            onPress={
              permission.canAskAgain
                ? requestPermission
                : () => Linking.openSettings()
            }
            style={styles.permission}
          >
            <Feather name="camera-off" size={30} color="#fff" />
            <Text style={styles.permissionText}>
              Autoriser l'accès à la caméra
            </Text>
          </Pressable>
        )}

        <Corners />
        {permission?.granted && !vm.result ? <ScanLine /> : null}
      </View>

      {vm.error ? (
        <Text style={styles.error}>{vm.error}</Text>
      ) : null}

      {vm.result ? (
        <View style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Feather name="check-circle" size={22} color={colors.success} />
            <Text style={styles.resultTitle}>QR Code identifié</Text>
          </View>

          {vm.result.kind === 'room' ? (
            <>
              <Text style={styles.label}>SALLE</Text>
              <Text style={styles.value}>{vm.result.room.name}</Text>

              <Text style={styles.detail}>
                Bâtiment : {vm.result.room.building}
              </Text>
              <Text style={styles.detail}>
                Étage : {vm.result.room.floor}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.label}>ÉQUIPEMENT</Text>
              <Text style={styles.value}>
                {vm.result.equipment.name}
              </Text>

              <Text style={styles.detail}>
                Catégorie : {vm.result.equipment.category}
              </Text>
              <Text style={styles.detail}>
                Salle : {vm.result.room?.name ?? 'Non renseignée'}
              </Text>
            </>
          )}

          <Pressable style={styles.resetButton} onPress={vm.reset}>
            <Feather name="refresh-cw" size={17} color="#fff" />
            <Text style={styles.resetText}>Scanner un autre QR Code</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.instruction}>
          {vm.ready
            ? 'Placez le QR Code au centre du cadre.'
            : 'Chargement des salles et équipements...'}
        </Text>
      )}

      <Pressable
        onPress={vm.toggleTorch}
        disabled={!permission?.granted}
        style={[styles.torch, vm.torch && styles.torchOn]}
      >
        <Feather
          name={vm.torch ? 'zap' : 'zap-off'}
          size={25}
          color={vm.torch ? colors.navy : '#fff'}
        />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: DARK,
    alignItems: 'center',
    padding: 20,
    gap: 14,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 23,
    color: '#fff',
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B8C4D5',
    textAlign: 'center',
    maxWidth: 310,
  },
  frame: {
    width: FRAME,
    height: FRAME,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderColor: '#5B8CFF',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 24,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 24,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#5B8CFF',
  },
  permission: {
    alignItems: 'center',
    gap: 12,
    padding: 24,
  },
  permissionText: {
    color: '#fff',
    fontFamily: fonts.semibold,
    textAlign: 'center',
  },
  instruction: {
    color: '#B8C4D5',
    fontFamily: fonts.regular,
    fontSize: 13,
    textAlign: 'center',
  },
  error: {
    color: '#FCA5A5',
    fontFamily: fonts.medium,
    fontSize: 13,
    textAlign: 'center',
  },
  resultCard: {
    width: '100%',
    maxWidth: FRAME + 40,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#fff',
    gap: 8,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  resultTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.text,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.label,
  },
  value: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.navy,
  },
  detail: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.label,
  },
  resetButton: {
    marginTop: 12,
    padding: 13,
    borderRadius: 10,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resetText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: '#fff',
  },
  torch: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  torchOn: {
    backgroundColor: '#FDE68A',
    borderColor: '#FDE68A',
  },
});
