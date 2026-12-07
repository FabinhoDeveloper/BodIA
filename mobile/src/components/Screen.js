import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../constants/theme';

/**
 * Wrapper de toda tela: safe area + fundo.
 *
 * NÃO envolver os filhos num TouchableWithoutFeedback para fechar o teclado.
 * Ele clona o filho e injeta nele os handlers do responder de toque, então o
 * View de flex:1 que embrulha a tela passa a reivindicar o toque assim que o
 * dedo encosta — e o ScrollView de dentro precisa arrancar o responder dele
 * para rolar. No Android isso fazia o primeiro swipe simplesmente não pegar.
 *
 * Fechar o teclado é responsabilidade do container de rolagem de cada tela:
 * keyboardShouldPersistTaps="handled" + keyboardDismissMode="on-drag".
 */
export default function Screen({ children, style, edges }) {
  return (
    <SafeAreaView style={styles.container} edges={edges}>
      <View style={[styles.flex, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
});
