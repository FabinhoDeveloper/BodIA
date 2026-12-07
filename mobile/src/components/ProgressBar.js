import { View, StyleSheet } from 'react-native';

import { colors } from '../constants/theme';

export default function ProgressBar({ progress, trackColor = colors.surface }) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <View style={[styles.track, { backgroundColor: trackColor }]}>
      <View style={[styles.fill, { width: `${clamped}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
});
