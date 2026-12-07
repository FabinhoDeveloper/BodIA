import { View, Text, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import Chip from '../components/Chip';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { DIET_CHIPS, PHYS_CHIPS } from '../constants/perfil';
import { colors, fonts } from '../constants/theme';


export default function OnboardingRestricoesScreen({ navigation }) {
  const { profile, toggleChip, updateField } = useOnboarding();

  const toggleAlimOutro = () => {
    const next = !profile.restrAlimOutroActive;
    updateField('restrAlimOutroActive', next);
    if (!next) updateField('restrAlimOutroText', '');
  };

  const toggleFisicaOutro = () => {
    const next = !profile.restrFisicaOutroActive;
    updateField('restrFisicaOutroActive', next);
    if (!next) updateField('restrFisicaOutroText', '');
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Restrições" step={8} total={8} onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <View style={styles.field}>
          <Text style={styles.label}>Restrições alimentares</Text>
          <View style={styles.chipRow}>
            {DIET_CHIPS.map((label) => (
              <Chip
                key={label}
                label={label}
                selected={profile.restrAlim.includes(label)}
                onPress={() => toggleChip('restrAlim', label)}
              />
            ))}
            <Chip label="Outro" selected={profile.restrAlimOutroActive} onPress={toggleAlimOutro} />
          </View>
          {profile.restrAlimOutroActive ? (
            <TextField
              value={profile.restrAlimOutroText}
              onChangeText={(text) => updateField('restrAlimOutroText', text)}
              placeholder="Qual restrição alimentar?"
            />
          ) : null}
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Restrições físicas / lesões</Text>
          <View style={styles.chipRow}>
            {PHYS_CHIPS.map((label) => (
              <Chip
                key={label}
                label={label}
                selected={profile.restrFisica.includes(label)}
                onPress={() => toggleChip('restrFisica', label)}
              />
            ))}
            <Chip
              label="Outro"
              selected={profile.restrFisicaOutroActive}
              onPress={toggleFisicaOutro}
            />
          </View>
          {profile.restrFisicaOutroActive ? (
            <TextField
              value={profile.restrFisicaOutroText}
              onChangeText={(text) => updateField('restrFisicaOutroText', text)}
              placeholder="Qual restrição física?"
            />
          ) : null}
        </View>
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title="Concluir"
          onPress={() => navigation.navigate('Signup', { origin: 'onboarding' })}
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
  },
  contentInner: {
    padding: 16,
    paddingHorizontal: 24,
    gap: 26,
  },
  field: {
    gap: 10,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
