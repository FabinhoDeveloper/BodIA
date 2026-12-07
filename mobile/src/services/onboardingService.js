import api from './api';

export async function enviarCadastro(payload) {
  const { data } = await api.post('/onboarding', payload);
  return data;
}

/**
 * Grava o cadastro quando o usuário aceita o plano na tela de revisão.
 *
 * Manda tudo de uma vez — conta, perfil e plano — porque é a requisição que CRIA
 * a identidade: não há token para apresentar antes de a conta existir. Nada foi
 * gravado antes desta chamada.
 *
 * Devolve `{ token, usuario }`, já autenticado: quem acabou de escolher a senha
 * não precisa digitá-la de novo na tela seguinte.
 */
export async function confirmarCadastro({ conta, perfil, plano }) {
  const { data } = await api.post('/cadastro', { conta, perfil, plano });
  return data;
}
