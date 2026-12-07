import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import { colors, fonts } from '../constants/theme';

export default function TreinoResumoScreen({ navigation }) {
  const { registro, acharSessao } = useApp();
  const { resumo } = registro;
  const sessao = acharSessao(resumo?.sessaoId);

  return (
    <Screen style={styles.container}>
      <View style={styles.iconCircle}>
        <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 12l6 6L20 6"
            stroke={colors.primary}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <Text style={styles.title}>Treino concluído!</Text>
      <Text style={styles.subtitle}>{sessao?.nome}</Text>
      <View style={styles.statsRow}>
        <View style={styles.statColumn}>
          <Text style={styles.statValue}>{resumo?.duracao ?? '0:00'}</Text>
          <Text style={styles.statLabel}>duração</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statColumn}>
          <Text style={styles.statValue}>{resumo?.series ?? 0}</Text>
          <Text style={styles.statLabel}>séries feitas</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statColumn}>
          <Text style={styles.statValue}>{resumo?.volume ?? 0}</Text>
          <Text style={styles.statLabel}>kg volume</Text>
        </View>
      </View>
      <PrimaryButton title="Voltar aos treinos" onPress={() => navigation.navigate('MainApp')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    padding: 32,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.heading700,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    justifyContent: 'space-around',
    width: '100%',
  },
  statColumn: {
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  statValue: {
    fontFamily: fonts.heading700,
    fontSize: 16,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: fonts.body400,
    fontSize: 11,
    color: colors.textSecondary,
  },
});
