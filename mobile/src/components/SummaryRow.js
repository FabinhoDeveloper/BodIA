import { View, Text, StyleSheet } from 'react-native';

import { colors, fonts } from '../constants/theme';

export default function SummaryRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={3}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 14,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  value: {
    flex: 1,
    fontFamily: fonts.body500,
    fontSize: 14,
    color: colors.textPrimary,
    textAlign: 'right',
  },
});
