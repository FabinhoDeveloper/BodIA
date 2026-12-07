import { Text, TouchableOpacity, StyleSheet } from 'react-native';

import { colors, fonts } from '../constants/theme';

export default function PrimaryButton({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'primary' && disabled && styles.primaryDisabled,
        variant === 'ghost' && styles.ghost,
        variant === 'outline' && styles.outline,
      ]}
    >
      <Text
        style={[
          styles.text,
          variant === 'primary' && { color: disabled ? colors.textSecondary : colors.onPrimary },
          variant === 'ghost' && { color: colors.secondary, fontSize: 15 },
          variant === 'outline' && { color: colors.secondary, fontSize: 15 },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryDisabled: {
    backgroundColor: colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  outline: {
    height: 50,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
    width: undefined,
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  text: {
    fontFamily: fonts.heading600,
    fontSize: 16,
  },
});
