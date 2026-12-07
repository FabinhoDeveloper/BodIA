import { View, Text, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { colors } from '../constants/theme';

export default function OnboardingMedidasScreen({ navigation }) {
  const { profile, updateField } = useOnboarding();

  const disabled = !(profile.peso && profile.altura);

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Medidas" step={2} total={8} onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <TextField
          label="Peso"
          value={profile.peso}
          onChangeText={(text) => updateField('peso', text)}
          placeholder="0"
          keyboardType="number-pad"
          suffix="kg"
        />
        <TextField
          label="Altura"
          value={profile.altura}
          onChangeText={(text) => updateField('altura', text)}
          placeholder="0"
          keyboardType="number-pad"
          suffix="cm"
        />
        <TextField
          label="% de gordura corporal"
          value={profile.gordura}
          onChangeText={(text) => updateField('gordura', text)}
          placeholder="0"
          keyboardType="number-pad"
          suffix="%"
          helperText="Não sabe? Pode pular."
        />
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title="Continuar"
          disabled={disabled}
          onPress={() => navigation.navigate('ObAtividade')}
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
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    paddingHorizontal: 24,
    gap: 24,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
