import api from './api';

/**
 * Devolve `{ token, usuario }` — o token vai para o armazenamento e para o
 * cabeçalho de toda requisição seguinte, o usuário vai para a tela.
 */
export async function entrar({ email, senha }) {
  const { data } = await api.post('/login', { email, senha });
  return data;
}

/**
 * Busca o plano ativo do usuário autenticado — treino, dieta e dados pessoais
 * numa resposta só. É o que alimenta Home, Treino, Dieta e Perfil.
 *
 * Sem id na URL: o backend responde com o plano de quem o token identifica.
 */
export async function buscarPlano() {
  const { data } = await api.get('/plano');
  return data;
}

/**
 * Gera um plano novo para quem já tem conta (RF20) e o grava, desativando a
 * ficha anterior.
 *
 * Sem payload: o perfil vem do banco. Pedir outro cardápio não é ocasião para o
 * app reenviar sexo, altura e objetivo — mudar isso é a tela de editar perfil.
 *
 * Devolve `{ plano, conferencia }`. O plano já vem no formato da consulta, com
 * os ids que as telas usam; a conferência é o desvio medido pelos validadores
 * (RF22), o mesmo par que o onboarding devolve. Antes vinha só o plano, e o
 * desvio de um plano regenerado ficava no log do servidor.
 */
export async function regenerarPlano() {
  const { data } = await api.post('/plano/regenerar');
  return data;
}

/**
 * Pede o link de redefinição de senha (RF03), que chega por e-mail.
 *
 * A resposta é a MESMA para e-mail cadastrado ou não — o servidor não diz qual,
 * para a tela não virar consulta de quem tem conta. Por isso não há nada a
 * devolver: a tela mostra sempre a mesma confirmação.
 */
export async function solicitarRedefinicaoSenha(email) {
  await api.post('/senha/esqueci', { email });
}

/**
 * Troca a senha de quem está logado. Devolve `{ token, usuario }`: a troca
 * invalida todos os tokens emitidos antes dela — inclusive o deste aparelho —,
 * e é com o token novo que a sessão continua.
 *
 * Senha atual errada volta 400, e não 401: um 401 derrubaria a sessão no
 * interceptor de `api.js`.
 */
export async function alterarSenha({ senhaAtual, novaSenha, confirmacao }) {
  const { data } = await api.patch('/senha', { senhaAtual, novaSenha, confirmacao });
  return data;
}
