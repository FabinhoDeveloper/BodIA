import AsyncStorage from '@react-native-async-storage/async-storage';

// Isola as chaves do storage: nenhuma tela precisa conhecê-las, e trocar de
// mecanismo depois (SecureStore, por exemplo) muda só este arquivo.
const CHAVE_USUARIO_ID = '@bodia:usuarioId';
const CHAVE_TOKEN = '@bodia:token';

/**
 * O token e o id são gravados JUNTOS, numa operação só, e apagados juntos.
 *
 * Separá-los abriria a janela em que o app tem um sem o outro — e um `usuarioId`
 * sem token faria o `AppNavigator` julgar que há sessão para restaurar, tentar
 * buscar o plano e tomar 401 na cara do usuário.
 */
export async function salvarSessao(usuarioId, token) {
  await AsyncStorage.multiSet([
    [CHAVE_USUARIO_ID, usuarioId],
    [CHAVE_TOKEN, token],
  ]);
}

/** Devolve `{ usuarioId, token }`, com `null` em cada campo que não existir. */
export async function lerSessao() {
  const pares = await AsyncStorage.multiGet([CHAVE_USUARIO_ID, CHAVE_TOKEN]);
  const valores = Object.fromEntries(pares);

  return {
    usuarioId: valores[CHAVE_USUARIO_ID] ?? null,
    token: valores[CHAVE_TOKEN] ?? null,
  };
}

export async function limparSessao() {
  await AsyncStorage.multiRemove([CHAVE_USUARIO_ID, CHAVE_TOKEN]);
}
