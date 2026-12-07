import { Text, TouchableOpacity, StyleSheet } from 'react-native';

import { colors, fonts } from '../constants/theme';

export default function Chip({ label, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? 'rgba(200,241,53,0.15)' : colors.surface,
          borderColor: selected ? colors.primary : 'transparent',
        },
      ]}
    >
      <Text style={[styles.label, { color: selected ? colors.primary : colors.textPrimary }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 100,
    borderWidth: 1.5,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 14,
  },
});
