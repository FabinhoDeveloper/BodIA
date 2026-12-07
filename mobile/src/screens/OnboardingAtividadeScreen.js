import { View, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import SelectableCard from '../components/SelectableCard';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { ACTIVITY_LEVELS } from '../constants/perfil';
import { colors } from '../constants/theme';


export default function OnboardingAtividadeScreen({ navigation }) {
  const { profile, updateField } = useOnboarding();

  const disabled = !profile.atividade;

  return (
    <Screen style={styles.container}>
      <HeaderNav
        title="Rotina de atividade"
        step={3}
        total={8}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.content}>
        {ACTIVITY_LEVELS.map((level) => (
          <SelectableCard
            key={level.id}
            title={level.title}
            description={level.desc}
            selected={profile.atividade === level.id}
            onPress={() => updateField('atividade', level.id)}
          />
        ))}
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          title="Continuar"
          disabled={disabled}
          onPress={() => navigation.navigate('ObExperiencia')}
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
