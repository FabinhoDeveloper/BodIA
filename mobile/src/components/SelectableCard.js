import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

import { colors, fonts } from '../constants/theme';

export default function SelectableCard({ title, description, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.card, { borderColor: selected ? colors.primary : 'transparent' }]}
    >
      <View style={styles.textColumn}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <View style={[styles.dotOuter, { borderColor: selected ? colors.primary : '#2A2A32' }]}>
        <View style={[styles.dotInner, { backgroundColor: selected ? colors.primary : 'transparent' }]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    width: '100%',
  },
  textColumn: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.textPrimary,
  },
  description: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  dotOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
