import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import DateField from '../components/DateField';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { colors, fonts } from '../constants/theme';

/**
 * As datas que o calendário deixa escolher — espelham `IDADE_MIN` e `IDADE_MAX`
 * (14 e 100 anos) de `data/limites-seguranca.ts`, no backend.
 *
 * O limite de 14 anos NÃO é preferência de interface: a equação de
 * Mifflin-St Jeor, que produz a TMB, foi validada em adultos, e o `EngineService`
 * recusa o perfil abaixo disso. Sem o limite aqui o usuário preenchia os oito
 * passos do onboarding para só então tomar um erro na tela de geração.
 *
 * `MAX_BIRTH_DATE` é a data em que alguém completa 14 anos HOJE — quem nasceu
 * exatamente nela é aceito, que é a mesma conta de aniversário do backend.
 */
const TODAY = new Date();
const MAX_BIRTH_DATE = new Date(TODAY.getFullYear() - 14, TODAY.getMonth(), TODAY.getDate());
const MIN_BIRTH_DATE = new Date(TODAY.getFullYear() - 100, TODAY.getMonth(), TODAY.getDate());

export default function OnboardingSobreVoceScreen({ navigation }) {
  const { profile, updateField } = useOnboarding();

  const disabled = !(profile.sexo && profile.dataNascimento);

  return (
    <Screen style={styles.container}>
      <HeaderNav
        title="Sobre você"
        step={1}
        total={8}
        onBack={() => navigation.goBack()}
      />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <View style={styles.field}>
          <Text style={styles.label}>Sexo biológico</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              onPress={() => updateField('sexo', 'M')}
              style={[styles.toggleButton, profile.sexo === 'M' && styles.toggleButtonActive]}
            >
              <Text
                style={[styles.toggleText, profile.sexo === 'M' && styles.toggleTextActive]}
              >
                Masculino
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => updateField('sexo', 'F')}
              style={[styles.toggleButton, profile.sexo === 'F' && styles.toggleButtonActive]}
            >
              <Text
                style={[styles.toggleText, profile.sexo === 'F' && styles.toggleTextActive]}
              >
                Feminino
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <DateField
          label="Data de nascimento"
          value={profile.dataNascimento}
          onChange={(date) => updateField('dataNascimento', date)}
          maximumDate={MAX_BIRTH_DATE}
          minimumDate={MIN_BIRTH_DATE}
          helperText="É preciso ter pelo menos 14 anos para usar o BodIA."
        />
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title="Continuar"
          disabled={disabled}
          onPress={() => navigation.navigate('ObMedidas')}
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
    gap: 28,
  },
  field: {
    gap: 10,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  toggleButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    fontFamily: fonts.body500,
    fontSize: 14,
    color: colors.textPrimary,
  },
  toggleTextActive: {
    color: colors.onPrimary,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
