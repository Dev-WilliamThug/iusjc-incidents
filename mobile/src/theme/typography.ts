import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
};

export const type = StyleSheet.create({
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.eyebrow,
  },
  h1: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.text, letterSpacing: -0.4 },
  body: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, lineHeight: 21 },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.label },
});
