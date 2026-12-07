import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect, Line, Circle } from 'react-native-svg';

import { colors, fonts } from '../constants/theme';

function HomeIcon({ color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 11l9-7 9 7"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 10v9a1 1 0 001 1h12a1 1 0 001-1v-9"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TreinoIcon({ color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Rect x={2} y={9} width={3} height={6} rx={1} fill={color} />
      <Rect x={19} y={9} width={3} height={6} rx={1} fill={color} />
      <Line x1={8} y1={12} x2={16} y2={12} stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <Rect x={5} y={7} width={3} height={10} rx={1} fill={color} />
      <Rect x={16} y={7} width={3} height={10} rx={1} fill={color} />
    </Svg>
  );
}

function DietaIcon({ color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 2v7a1.2 1.2 0 002.4 0V2M9.2 2v7M10.4 2v7M9.2 9v13"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M15.5 2c-1.6 0-2.8 1.7-2.8 3.8s1.6 5.2 2.8 5.2v11"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PerfilIcon({ color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={2} />
      <Path d="M4 20c0-4 4-6 8-6s8 2 8 6" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

const TABS = [
  { name: 'Home', label: 'Início', Icon: HomeIcon },
  { name: 'Treino', label: 'Treino', Icon: TreinoIcon },
  { name: 'Dieta', label: 'Dieta', Icon: DietaIcon },
  { name: 'Perfil', label: 'Perfil', Icon: PerfilIcon },
];

export default function TabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: 10 + insets.bottom }]}>
      {state.routes.map((route, index) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;

        const isFocused = state.index === index;
        const color = isFocused ? colors.primary : colors.textSecondary;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity key={route.key} onPress={onPress} style={styles.tabButton}>
            <tab.Icon color={color} />
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.surface,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 14,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 11,
  },
});
