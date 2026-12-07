import { View, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import SelectableCard from '../components/SelectableCard';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { GOAL_OPTIONS } from '../constants/perfil';
import { colors } from '../constants/theme';


export default function OnboardingObjetivoScreen({ navigation }) {
  const { profile, updateField } = useOnboarding();

  const disabled = !profile.objetivo;

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Objetivo" step={5} total={8} onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        {GOAL_OPTIONS.map((goal) => (
          <SelectableCard
            key={goal.id}
            title={goal.title}
            description={goal.desc}
            selected={profile.objetivo === goal.id}
            onPress={() => updateField('objetivo', goal.id)}
          />
        ))}
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          title="Continuar"
          disabled={disabled}
          onPress={() => navigation.navigate('ObTreino')}
        />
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
    padding: 16,
    paddingHorizontal: 24,
    gap: 12,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
