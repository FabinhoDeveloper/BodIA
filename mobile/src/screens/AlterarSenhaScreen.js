import { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import { alterarSenha } from '../services/usuarioService';
import { colors, fonts } from '../constants/theme';

// Espelha SENHA_MIN do backend (config/auth.ts), o mesmo número do cadastro.
const SENHA_MIN = 8;

/**
 * Troca de senha dentro da conta (RF03).
 *
 * Pede a senha ATUAL além do token, pela mesma razão da exclusão de conta: um
 * aparelho desbloqueado por alguns segundos não pode bastar para trancar o dono
 * fora da própria conta.
 *
 * A troca derruba as sessões dos OUTROS aparelhos — o servidor recusa todo
 * token emitido antes dela. Este aparelho continua logado porque a resposta
 * traz um token novo, instalado antes de qualquer outra chamada.
 */
export default function AlterarSenhaScreen({ navigation }) {
  const { iniciarSessao } = useApp();
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erroAtual, setErroAtual] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const novaCurta = novaSenha.length > 0 && novaSenha.length < SENHA_MIN;
  const naoConfere = confirmacao.length > 0 && confirmacao !== novaSenha;
  const valido =
    senhaAtual.length > 0 && novaSenha.length >= SENHA_MIN && confirmacao === novaSenha;

  const salvar = async () => {
    if (!valido || salvando) return;

    setSalvando(true);
    setErroAtual(null);
    try {
      const { token, usuario } = await alterarSenha({ senhaAtual, novaSenha, confirmacao });

      // O token antigo morreu com a troca: o novo precisa estar no cabeçalho
      // antes de qualquer outra requisição, senão ela voltaria 401 e o
      // interceptor derrubaria a sessão.
      await iniciarSessao(usuario.usuarioId, token);

      Alert.alert(
        'Senha alterada',
        'Sua senha foi trocada. Se você estava logado em outro aparelho, será preciso entrar de novo por lá.',
      );
      navigation.goBack();
    } catch (e) {
      // 400 é recusa do servidor — quase sempre a senha atual errada, já que
      // comprimento e confirmação são conferidos aqui antes do envio. Qualquer
      // outra coisa é rede, e nada foi gravado.
      if (e.response?.status === 400) {
        setErroAtual(e.response.data?.message ?? 'Senha atual incorreta');
      } else {
        Alert.alert('Não foi possível alterar', 'Verifique sua conexão e tente de novo.');
      }
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Alterar senha" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={20}
      >
        <Text style={styles.intro}>
          Ao trocar a senha, os outros aparelhos conectados à sua conta serão desconectados.
        </Text>

        <TextField
          label="Senha atual"
          value={senhaAtual}
          onChangeText={(v) => {
            setSenhaAtual(v);
            setErroAtual(null);
          }}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          error={Boolean(erroAtual)}
          errorText={erroAtual}
        />
        <TextField
          label="Nova senha"
          value={novaSenha}
          onChangeText={(v) => {
            setNovaSenha(v);
            setErroAtual(null);
          }}
          placeholder="Mín. 8 caracteres"
          secureTextEntry
          autoCapitalize="none"
          error={novaCurta}
          errorText={`Mínimo de ${SENHA_MIN} caracteres`}
          helperText={`Mínimo de ${SENHA_MIN} caracteres`}
        />
        <TextField
          label="Repita a nova senha"
          value={confirmacao}
          onChangeText={(v) => {
            setConfirmacao(v);
            setErroAtual(null);
          }}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          error={naoConfere}
          errorText="As senhas não conferem"
        />
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title={salvando ? 'Salvando…' : 'Salvar nova senha'}
          disabled={!valido || salvando}
          onPress={salvar}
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
  footer: {
    padding: 24,
  },
});
