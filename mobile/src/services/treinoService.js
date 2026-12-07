import api from './api';

/**
 * Treinos executados — a execução, não a prescrição (essa vem no plano, em
 * treino.sessoes).
 *
 * O período é a SEMANA, e não o dia como na água e na refeição: a TreinoScreen
 * mostra um card por dia da semana e marca os feitos, então a pergunta é "o que
 * já fiz nesta semana". Quem recorta a semana é o backend, no fuso de Brasília —
 * o app não envia data.
 *
 * `concluir` devolve o mesmo formato de `buscarTreinos` (a semana inteira), então
 * a tela nunca precisa de um GET depois de finalizar.
 *
 * Quem soma duração, séries e volume é o backend: quem abre o histórico de uma
 * semana atrás não tem as séries daquele dia em mãos para refazer a conta.
 */

export async function buscarTreinos() {
  const { data } = await api.get('/treino');
  return data;
}

/**
 * Histórico de um intervalo (RF27). `de` e `ate` em "AAAA-MM-DD", com o `ate`
 * inclusivo — é a mesma rota da semana, com o período explícito.
 */
export async function buscarHistorico(de, ate) {
  const { data } = await api.get('/treino', { params: { de, ate } });
  return data;
}

/**
 * Abre o treino no servidor. É `iniciadoEm` que mede a duração, então a abertura
 * precisa acontecer quando o usuário começa de fato — mandar tudo só no fim
 * obrigaria a confiar num cronômetro enviado pelo app.
 *
 * Idempotente: reabrir a mesma sessão devolve o treino que já estava aberto.
 */
export async function abrirTreino(sessaoTreinoId) {
  const { data } = await api.post('/treino', { sessaoTreinoId });
  return data;
}

export async function concluirTreino(registroTreinoId, series) {
  const { data } = await api.post(`/treino/${registroTreinoId}/concluir`, { series });
  return data;
}
