import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

import { colors, fonts } from '../constants/theme';

export default function Stepper({ value, onDecrement, onIncrement, minReached, maxReached }) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={onDecrement}
        disabled={minReached}
        style={[styles.button, minReached && styles.buttonDisabled]}
      >
        <Text style={styles.buttonText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.value}>{value}</Text>
      <TouchableOpacity
        onPress={onIncrement}
        disabled={maxReached}
        style={[styles.button, maxReached && styles.buttonDisabled]}
      >
        <Text style={styles.buttonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    fontFamily: fonts.body400,
    fontSize: 22,
    color: colors.textPrimary,
  },
  value: {
    fontFamily: fonts.heading700,
    fontSize: 34,
    color: colors.textPrimary,
    minWidth: 44,
    textAlign: 'center',
  },
});
