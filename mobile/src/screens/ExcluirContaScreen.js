import { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import { excluirConta } from '../services/perfilService';
import { colors, fonts } from '../constants/theme';

const APAGADO = [
  'Seus dados pessoais e o perfil físico',
  'Seu histórico de peso',
  'Seus planos de treino e de dieta, atuais e anteriores',
  'Seus registros de água, refeições e treinos',
];

/**
 * Exclusão permanente da conta (RF35 / UC18), exigida pela LGPD.
 *
 * É uma TELA, e não um `Alert` de confirmação, por dois motivos: a senha
 * precisa ser digitada, e o usuário precisa ler o que exatamente será apagado
 * antes de decidir. Um diálogo de duas linhas com um botão "Excluir" não dá
 * essa chance.
 *
 * A confirmação por senha é do servidor: a tela apenas a coleta.
 */
export default function ExcluirContaScreen({ navigation }) {
  const { resetApp } = useApp();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const confirmar = () => {
    if (!senha || excluindo) return;

    Alert.alert(
      'Excluir sua conta?',
      'Esta ação é permanente. Seus dados não poderão ser recuperados.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: excluir },
      ],
    );
  };

  const excluir = async () => {
    setExcluindo(true);
    setErro(false);
    try {
      await excluirConta(senha);

      // A sessão precisa cair junto: o token continuaria válido até expirar,
      // apontando para um usuário que não existe mais.
      resetApp();
      navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    } catch (e) {
      if (e.response?.status === 401) {
        setErro(true);
      } else {
        Alert.alert(
          'Não foi possível excluir',
          'Verifique sua conexão e tente de novo.',
        );
      }
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Excluir conta" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={20}
      >
        <View style={styles.card}>
          <Text style={styles.titulo}>O que será apagado</Text>
          {APAGADO.map((item) => (
            <Text key={item} style={styles.item}>
              • {item}
            </Text>
          ))}
          <Text style={styles.aviso}>
            A exclusão é permanente e não pode ser desfeita.
          </Text>
        </View>

        <TextField
          label="Confirme sua senha"
          value={senha}
          onChangeText={(v) => {
            setSenha(v);
            setErro(false);
          }}
          placeholder="••••••••"
          secureTextEntry
          error={erro}
          errorText="Senha incorreta"
        />
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title={excluindo ? 'Excluindo…' : 'Excluir minha conta'}
          disabled={!senha || excluindo}
          onPress={confirmar}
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 8,
  },
  titulo: {
    fontFamily: fonts.heading600,
    fontSize: 16,
    color: colors.textPrimary,
  },
  item: {
    fontFamily: fonts.body400,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  aviso: {
    fontFamily: fonts.body500,
    fontSize: 13,
    lineHeight: 19,
    color: colors.error,
    marginTop: 4,
  },
  footer: {
    padding: 24,
  },
});
