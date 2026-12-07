import { View, Text, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import Stepper from '../components/Stepper';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { colors, fonts } from '../constants/theme';

const SPLIT_TEXT = {
  2: '2 dias → Full body',
  3: '3 dias → Push / Pull / Legs',
  4: '4 dias → Superior / Inferior',
  5: '5 dias → Upper/Lower + Push/Pull/Legs',
  6: '6 dias → Push / Pull / Legs x2',
};

export default function OnboardingTreinoScreen({ navigation }) {
  const { profile, updateField } = useOnboarding();

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Treino" step={6} total={8} onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.label}>Dias disponíveis por semana</Text>
        <Stepper
          value={profile.dias}
          minReached={profile.dias <= 2}
          maxReached={profile.dias >= 6}
          onDecrement={() => updateField('dias', Math.max(2, profile.dias - 1))}
          onIncrement={() => updateField('dias', Math.min(6, profile.dias + 1))}
        />
        <Text style={styles.splitText}>{SPLIT_TEXT[profile.dias]}</Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="Continuar" onPress={() => navigation.navigate('ObRefeicoes')} />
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
  splitText: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.primary,
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
