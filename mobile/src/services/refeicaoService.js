import api from './api';

/**
 * Refeições marcadas como comidas — a execução, não a prescrição (essa vem no
 * plano, em dieta.refeicoes).
 *
 * As três chamadas devolvem o MESMO formato, o resumo do dia inteiro
 * (`{ dia, registros, consumido, metas, totalRefeicoes }`): marcar e desmarcar
 * já trazem o consumido recalculado, então a tela nunca precisa de um GET
 * depois de um toque.
 *
 * Quem soma kcal e macros é o backend. Fazer isso aqui daria errado quando o
 * plano fosse regenerado no meio do dia: a refeição marcada pertence à ficha
 * antiga, que o app não tem mais em mãos.
 *
 * O usuário sai do token, como na hidratação — não da URL.
 */

export async function buscarRefeicoes() {
  const { data } = await api.get('/refeicao');
  return data;
}

export async function marcarRefeicao(refeicaoId) {
  const { data } = await api.post('/refeicao', { refeicaoId });
  return data;
}

export async function desmarcarRefeicao(refeicaoId) {
  const { data } = await api.delete(`/refeicao/${refeicaoId}`);
  return data;
}
