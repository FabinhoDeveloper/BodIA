import { View, Text, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import Stepper from '../components/Stepper';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { colors, fonts } from '../constants/theme';

// Espelha DISTRIBUICAO_REFEICOES no backend (src/services/engine.service.ts).
// É lá que a divisão vale — aqui o texto só mostra ao usuário o que ele está
// escolhendo. Ao mexer nos percentuais de um lado, mexer no outro também.
const DISTRIBUICAO_TEXT = {
  3: 'Café 25% · Almoço 40% · Jantar 35%',
  4: 'Café 20% · Almoço 35% · Lanche 15% · Jantar 30%',
  5: 'Café 20% · Lanche manhã 10% · Almoço 35% · Lanche tarde 10% · Jantar 25%',
  6: 'Café 20% · Lanche manhã 10% · Almoço 30% · Lanche tarde 10% · Jantar 20% · Ceia 10%',
};

export default function OnboardingRefeicoesScreen({ navigation }) {
  const { profile, updateField } = useOnboarding();

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Refeições" step={7} total={8} onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.label}>Refeições por dia</Text>
        <Stepper
          value={profile.refeicoes}
          minReached={profile.refeicoes <= 3}
          maxReached={profile.refeicoes >= 6}
          onDecrement={() => updateField('refeicoes', Math.max(3, profile.refeicoes - 1))}
          onIncrement={() => updateField('refeicoes', Math.min(6, profile.refeicoes + 1))}
        />
        <Text style={styles.distribuicaoText}>{DISTRIBUICAO_TEXT[profile.refeicoes]}</Text>
        <Text style={styles.hint}>
          Suas calorias e macros do dia são divididos entre essas refeições.
        </Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="Continuar" onPress={() => navigation.navigate('ObRestricoes')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 24,
    gap: 20,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  distribuicaoText: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.primary,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 8,
  },
  hint: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
