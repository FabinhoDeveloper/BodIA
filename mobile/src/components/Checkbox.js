import { TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '../constants/theme';

export default function Checkbox({ checked, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.box,
        {
          backgroundColor: checked ? colors.primary : 'transparent',
          borderColor: checked ? 'transparent' : colors.border,
        },
      ]}
    >
      {checked ? (
        <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 12l6 6L20 6"
            stroke={colors.background}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
});
