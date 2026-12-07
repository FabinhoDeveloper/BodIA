import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

import { colors, fonts } from '../constants/theme';

export default function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  suffix,
  error = false,
  errorText,
  helperText,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  const borderColor = error ? colors.error : focused ? colors.primary : 'transparent';
  const hasAdornment = secureTextEntry || Boolean(suffix);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={secureTextEntry && !visible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { borderColor, paddingRight: hasAdornment ? 48 : 16 }]}
        />
        {secureTextEntry ? (
          <TouchableOpacity
            onPress={() => setVisible((v) => !v)}
            style={styles.adornmentButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {visible ? (
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"
                  stroke={colors.textSecondary}
                  strokeWidth={1.6}
                />
                <Circle cx={12} cy={12} r={3} stroke={colors.textSecondary} strokeWidth={1.6} />
              </Svg>
            ) : (
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M3 3l18 18"
                  stroke={colors.textSecondary}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                />
                <Path
                  d="M2 12s3.6-7 10-7c1.7 0 3.2.4 4.5 1.1M22 12s-1.4 2.7-4 4.6M9.9 9.9a3 3 0 004.2 4.2"
                  stroke={colors.textSecondary}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                />
              </Svg>
            )}
          </TouchableOpacity>
        ) : null}
        {suffix && !secureTextEntry ? (
          <Text style={styles.suffix} pointerEvents="none">
            {suffix}
          </Text>
        ) : null}
      </View>
      {error && errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
      {!error && helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    height: 54,
    paddingLeft: 16,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    color: colors.textPrimary,
    fontFamily: fonts.body400,
    fontSize: 15,
  },
  adornmentButton: {
    position: 'absolute',
    right: 2,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suffix: {
    position: 'absolute',
    right: 16,
    color: colors.textSecondary,
    fontFamily: fonts.body400,
    fontSize: 15,
  },
  errorText: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.error,
  },
  helperText: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
