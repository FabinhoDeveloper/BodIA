import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import Checkbox from '../components/Checkbox';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding, serializeProfileForBackend } from '../contexts/OnboardingContext';
import { colors, fonts } from '../constants/theme';

export default function SignupScreen({ navigation, route }) {
  const { profile } = useOnboarding();
  const origin = route.params?.origin ?? 'login';
  const cameFromOnboarding = origin === 'onboarding';

  const [primeiroNome, setPrimeiroNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmSenha, setConfirmSenha] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const confirmMismatch = confirmSenha.length > 0 && confirmSenha !== senha;
  const disabled = !(
    primeiroNome &&
    sobrenome &&
    email &&
    senha.length >= 8 &&
    confirmSenha === senha &&
    termsAccepted
  );

  const handleSubmit = () => {
    if (disabled) return;

    // Vindo do onboarding, o usuário revisa os dados no Resumo antes de a IA
    // gerar o plano — é lá que a geração é disparada. Sem onboarding não há
    // perfil para calcular, então não há nada a revisar nem a gerar.
    if (cameFromOnboarding) {
      navigation.navigate('Resumo', {
        payload: {
          // O aceite viaja com a conta (RF36): é condição para ela existir, e o
          // backend recusa o cadastro sem ele — o `disabled` do botão é
          // conveniência de tela, não a garantia.
          conta: { nome: primeiroNome, sobrenome, email, senha, aceiteTermos: termsAccepted },
          perfil: serializeProfileForBackend(profile),
        },
      });
    } else {
      navigation.navigate('Success', { type: 'signup', origin });
    }
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Criar conta" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        {cameFromOnboarding ? (
          <View style={styles.banner}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M4 12l6 6L20 6"
                stroke={colors.primary}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.bannerText}>
              Seu perfil do onboarding foi salvo — falta só criar a conta.
            </Text>
          </View>
        ) : null}
        <TextField
          label="Primeiro nome"
          value={primeiroNome}
          onChangeText={setPrimeiroNome}
          placeholder="Seu primeiro nome"
        />
        <TextField
          label="Sobrenome"
          value={sobrenome}
          onChangeText={setSobrenome}
          placeholder="Seu sobrenome"
        />
        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextField
          label="Senha"
          value={senha}
          onChangeText={setSenha}
          placeholder="Mín. 8 caracteres"
          secureTextEntry
          helperText="Mínimo de 8 caracteres"
        />
        <TextField
          label="Confirmar senha"
          value={confirmSenha}
          onChangeText={setConfirmSenha}
          placeholder="Repita a senha"
          secureTextEntry
          error={confirmMismatch}
          errorText="As senhas não coincidem"
        />
        <View style={styles.termsRow}>
          <Checkbox checked={termsAccepted} onPress={() => setTermsAccepted((v) => !v)} />
          <Text style={styles.termsText}>
            Li e aceito o{' '}
            <Text style={styles.linkText} onPress={() => navigation.navigate('Termos')}>
              aviso legal e a política de privacidade
            </Text>
            . O BodIA não substitui orientação de profissional de saúde.
          </Text>
        </View>
        <PrimaryButton
          title="Criar conta e ver meu plano"
          onPress={handleSubmit}
          disabled={disabled}
        />
        <Text style={styles.footerText}>
          Já tem conta?{' '}
          <Text style={styles.linkText} onPress={() => navigation.navigate('Login')}>
            Entrar
          </Text>
        </Text>
      </KeyboardAwareScrollView>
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
    padding: 24,
    paddingTop: 12,
    gap: 18,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  bannerText: {
    flex: 1,
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 4,
  },
  termsText: {
    flex: 1,
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  linkText: {
    color: colors.secondary,
    fontFamily: fonts.body500,
  },
  footerText: {
    textAlign: 'center',
    fontFamily: fonts.body400,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
