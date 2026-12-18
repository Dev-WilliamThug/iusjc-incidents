import { Feather } from '@expo/vector-icons';
import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts, radius, type } from '../theme';

export type TextFieldRef = ComponentRef<typeof TextInput>;

interface Props extends TextInputProps {
  ref?: Ref<TextFieldRef>;
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  secure?: boolean;
}

/** Champ de saisie au style des formulaires de la maquette (fond gris clair, coins 11). */
export function TextField({ ref, label, icon, secure, style, onFocus, onBlur, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.wrap}>
      <Text style={type.label}>{label}</Text>
      <View style={[styles.field, focused && styles.focused]}>
        {icon ? <Feather name={icon} size={17} color={focused ? colors.primary : colors.muted} /> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.eyebrow}
          secureTextEntry={secure && hidden}
          style={[styles.input, style]}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {secure ? (
          <Pressable
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
            onPress={() => setHidden((h) => !h)}
          >
            <Feather name={hidden ? 'eye' : 'eye-off'} size={17} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 7 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  focused: { borderColor: colors.primary, backgroundColor: colors.surface },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.text, paddingVertical: 12 },
});
