import { View, Text, ScrollView, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import { AVISO_LEGAL, CONTATO, POLITICA_PRIVACIDADE } from '../constants/termos';
import { colors, fonts } from '../constants/theme';

/**
 * Aviso legal (RF36) e política de privacidade (RNF22), lado a lado.
 *
 * São uma tela só, e não duas, porque o usuário aceita os dois no mesmo toque
 * do cadastro: separá-los daria a impressão de que se pode aceitar um sem o
 * outro. Chega tanto do link do cadastro quanto do menu do Perfil — o texto que
 * ele aceitou é o mesmo que ele consegue reler depois.
 */
export default function TermosScreen({ navigation }) {
  return (
    <Screen style={styles.container}>
      <HeaderNav title="Aviso legal e privacidade" onBack={() => navigation.goBack()} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Secao secao={AVISO_LEGAL} destaque />
        <Secao secao={POLITICA_PRIVACIDADE} />
        <Text style={styles.contato}>{CONTATO}</Text>
      </ScrollView>
    </Screen>
  );
}

function Secao({ secao, destaque = false }) {
  return (
    <View style={[styles.card, destaque && styles.cardDestaque]}>
      <Text style={styles.titulo}>{secao.titulo}</Text>
      {secao.paragrafos.map((paragrafo) => (
        <Text key={paragrafo} style={styles.paragrafo}>
          {paragrafo}
        </Text>
      ))}
    </View>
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
    gap: 18,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },
  // O aviso legal é o que a lei exige que se leia; a borda o separa do resto.
  cardDestaque: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  titulo: {
    fontFamily: fonts.heading700,
    fontSize: 17,
    color: colors.textPrimary,
  },
  paragrafo: {
    fontFamily: fonts.body400,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  contato: {
    fontFamily: fonts.body400,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});
