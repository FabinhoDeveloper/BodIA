import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts } from '../constants/theme';

export default function HeaderNav({ title, onBack, step = 0, total = 0 }) {
  const hasProgress = step > 0 && total > 0;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path
                d="M15 18l-6-6 6-6"
                stroke={colors.textPrimary}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </TouchableOpacity>
        ) : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {hasProgress ? (
        <View style={styles.progressRow}>
          {Array.from({ length: total }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.segment,
                { backgroundColor: index < step ? colors.primary : colors.border },
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
    backgroundColor: colors.background,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginLeft: -10,
  },
  title: {
    fontFamily: fonts.heading600,
    fontSize: 17,
    color: colors.textPrimary,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    paddingBottom: 4,
  },
  segment: {
    height: 4,
    borderRadius: 2,
    flex: 1,
  },
});
