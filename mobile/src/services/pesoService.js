import api from './api';

/**
 * Peso corporal registrado (RF33) e o recálculo que ele dispara (RF34).
 *
 * As duas chamadas devolvem o MESMO formato — `{ historico, metas,
 * planoDesatualizado }` —, então registrar já traz as metas novas e a tela nunca
 * precisa de um GET depois.
 *
 * NÃO existe um campo `pesoAtualKg`: ele é `historico[0].pesoKg`, e duas cópias
 * do mesmo fato divergem. Quem recalcula TMB, GET, calorias, macros e água é o
 * motor determinístico no servidor — o app não faz conta de plano.
 */

export async function buscarPeso() {
  const { data } = await api.get('/peso');
  return data;
}

export async function registrarPeso(pesoKg) {
  const { data } = await api.post('/peso', { pesoKg });
  return data;
}
