import api from './api';

/**
 * Hidratação registrada — o consumo, não a meta (essa vem no plano, em
 * dieta.metas.aguaMl).
 *
 * As três chamadas devolvem o MESMO formato, o resumo do dia inteiro
 * (`{ dia, totalMl, metaMl, registros }`): registrar e desfazer já trazem o
 * total atualizado, então a tela nunca precisa de um GET depois de um toque.
 *
 * O `dia` é decidido pelo backend, no fuso de Brasília — o app não envia data.
 *
 * O usuário também não viaja mais na URL: quem está pedindo sai do token, no
 * cabeçalho que o interceptor de `api.js` injeta. Enquanto o id ia no caminho,
 * qualquer um que descobrisse um id escrevia e apagava no histórico alheio.
 */

export async function buscarHidratacao() {
  const { data } = await api.get('/hidratacao');
  return data;
}

export async function registrarAgua(volumeMl) {
  const { data } = await api.post('/hidratacao', { volumeMl });
  return data;
}

export async function removerAgua(registroId) {
  const { data } = await api.delete(`/hidratacao/${registroId}`);
  return data;
}
