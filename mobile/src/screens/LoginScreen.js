import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import { entrar } from '../services/usuarioService';
import { colors, fonts } from '../constants/theme';

export default function LoginScreen({ navigation }) {
  const { iniciarSessao, carregarPlano } = useApp();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState(false);
  const [entrando, setEntrando] = useState(false);

  const disabled = !(email && senha);

  const handleSubmit = async () => {
    if (disabled || entrando) return;

    setEntrando(true);
    setError(false);
    try {
      const { token, usuario } = await entrar({ email: email.trim(), senha });

      // A sessão vem PRIMEIRO: é ela que instala o token no cabeçalho, e sem
      // ele a busca do plano logo abaixo voltaria 401.
      await iniciarSessao(usuario.usuarioId, token);

      // O plano precisa estar carregado ANTES de navegar: as telas principais
      // dependem dele e ficariam vazias por um instante.
      await carregarPlano();

      navigation.reset({ index: 0, routes: [{ name: 'MainApp' }] });
    } catch (e) {
      // 401 é credencial errada; qualquer outra coisa é falha de rede. O erro
      // sob o campo só aparece no primeiro caso: uma queda de rede DEPOIS de a
      // senha ter sido aceita marcaria "senha incorreta" numa senha correta.
      if (e.response?.status === 401) {
        setError(true);
      } else {
        Alert.alert('Erro ao entrar', `Não foi possível falar com o servidor.\n\n${e.message}`);
      }
    } finally {
      setEntrando(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Entrar" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <TextField
          label="E-mail"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError(false);
          }}
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextField
          label="Senha"
          value={senha}
          onChangeText={(text) => {
            setSenha(text);
            setError(false);
          }}
          placeholder="••••••••"
          secureTextEntry
          error={error}
          errorText="E-mail ou senha incorretos"
        />
        <TouchableOpacity
          style={styles.forgotLink}
          // Leva o que já foi digitado: quem esqueceu a senha costuma ter
          // acabado de errar o login com o e-mail certo.
          onPress={() => navigation.navigate('EsqueciSenha', { email: email.trim() })}
        >
          <Text style={styles.linkText}>Esqueci minha senha</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <PrimaryButton
          title={entrando ? 'Entrando...' : 'Entrar'}
          onPress={handleSubmit}
          disabled={disabled || entrando}
        />
        <Text style={styles.footerText}>
          Não tem conta?{' '}
          <Text
            style={styles.linkText}
            onPress={() => navigation.navigate('Signup', { origin: 'login' })}
          >
            Criar conta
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
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 12,
    gap: 20,
  },
  forgotLink: {
    alignSelf: 'flex-start',
    marginTop: -8,
  },
  linkText: {
    fontFamily: fonts.body500,
    fontSize: 14,
    color: colors.secondary,
  },
  footerText: {
    textAlign: 'center',
    fontFamily: fonts.body400,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
