import { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import { solicitarRedefinicaoSenha } from '../services/usuarioService';
import { colors, fonts } from '../constants/theme';

/**
 * Esqueci minha senha (RF03).
 *
 * A tela só pede o link. A senha nova é escolhida numa página web que o link do
 * e-mail abre (servida pelo backend): o app não tem deep link, e a página
 * funciona em qualquer cliente de e-mail, no Expo Go e no APK.
 *
 * A confirmação é a MESMA para qualquer e-mail — cadastrado ou não —, porque o
 * servidor responde igual nos dois casos. Dizer "e-mail não encontrado" aqui
 * transformaria a tela numa consulta de quem tem conta.
 */
export default function EsqueciSenhaScreen({ navigation, route }) {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const enviar = async () => {
    if (!emailValido || enviando) return;

    setEnviando(true);
    try {
      await solicitarRedefinicaoSenha(email.trim());
      setEnviado(true);
    } catch (e) {
      // 429 é o limite de pedidos por IP; o resto é rede. Nos dois casos nada
      // saiu, e a tela não pode dizer que saiu.
      const mensagem =
        e.response?.data?.message ?? 'Não foi possível falar com o servidor. Tente de novo.';
      Alert.alert('Não foi possível enviar', mensagem);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Esqueci minha senha" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={20}
      >
        <Text style={styles.intro}>
          Informe o e-mail da sua conta. Enviaremos um link para você escolher uma senha nova.
        </Text>

        <TextField
          label="E-mail"
          value={email}
          onChangeText={(texto) => {
            setEmail(texto);
            setEnviado(false);
          }}
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {enviado ? (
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
              Se o e-mail estiver cadastrado, você receberá um link em alguns minutos. Confira
              também a caixa de spam. O link vale por 30 minutos e só pode ser usado uma vez.
            </Text>
          </View>
        ) : null}
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        {enviado ? (
          <PrimaryButton title="Voltar para o login" onPress={() => navigation.goBack()} />
        ) : (
          <PrimaryButton
            title={enviando ? 'Enviando…' : 'Enviar link'}
            disabled={!emailValido || enviando}
            onPress={enviar}
          />
        )}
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
    padding: 24,
    paddingTop: 12,
    gap: 20,
  },
  intro: {
    fontFamily: fonts.body400,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    lineHeight: 19,
    color: colors.textSecondary,
  },
  footer: {
    padding: 24,
  },
});
