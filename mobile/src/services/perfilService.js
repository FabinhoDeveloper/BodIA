import api from './api';

/**
 * Perfil do usuário (RF10).
 *
 * `atualizarPerfil` recebe SÓ o que mudou: campo ausente é campo não alterado.
 * Mandar o perfil inteiro a cada salvamento transformaria um campo esquecido no
 * formulário em apagamento silencioso — é por isso que a rota é PATCH.
 *
 * A resposta diz se as metas foram recalculadas (`recalculado`) e se o cardápio
 * ficou defasado (`planoDesatualizado`): mexer no objetivo muda a meta calórica,
 * mexer só nas restrições não muda número nenhum.
 *
 * O PESO não passa por aqui — tem rota própria (`pesoService`), porque é um
 * evento com histórico e não um campo que se sobrescreve.
 */

export async function buscarPerfil() {
  const { data } = await api.get('/perfil');
  return data;
}

export async function atualizarPerfil(alteracoes) {
  const { data } = await api.patch('/perfil', alteracoes);
  return data;
}

/**
 * Apaga a conta e todos os dados pessoais (RF35, LGPD).
 *
 * Manda a SENHA além do token: a exclusão é irreversível e não tem desfazer, e
 * um aparelho desbloqueado por alguns segundos bastaria para destruir o
 * histórico de alguém.
 */
export async function excluirConta(senha) {
  await api.delete('/conta', { data: { senha } });
}
