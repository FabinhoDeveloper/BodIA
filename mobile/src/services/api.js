import axios from 'axios';
import Constants from 'expo-constants';

const BACKEND_PORT = 3333;

// Em device físico, 'localhost' é o próprio celular — o app precisa do IP da máquina
// que roda o backend. O Expo já expõe esse IP (é o mesmo que o Metro usa para servir
// o bundle), então derivamos o host dele em vez de hardcodar.
function resolveHost() {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  const host = hostUri?.split(':')[0];
  return host || 'localhost';
}

// Em produção — ou sempre que EXPO_PUBLIC_API_URL estiver definida — essa URL
// fixa vence a resolução automática. Sem ela, mantém o comportamento de dev
// local (IP do Metro), que continua útil quando o backend roda na própria
// máquina.
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || `http://${resolveHost()}:${BACKEND_PORT}/api`;

const BASE_URL_PROD = "https://bodia.duckdns.org/api"
const LOCAL_URL = "http://192.168.2.125:3333/api"

// ⚠️ APONTANDO PARA A REDE LOCAL, DE PROPÓSITO — para desenvolver contra o
// backend da máquina. Enquanto estiver assim, `API_BASE_URL`, o `.env` e os
// scripts `start:aws`/`start:local` não têm efeito nenhum: qualquer build sai
// procurando este IP.
//
// ANTES DE GERAR APK PARA DEMONSTRAÇÃO, troque para `API_BASE_URL`. Foi
// exatamente por esta linha que uma build saiu apontando pro notebook de alguém
// em vez do servidor, sem nada acusar.
const api = axios.create({
  baseURL: BASE_URL_PROD,
  // Precisa ser maior que o pior caso do backend, para o app receber o erro do
  // servidor em vez de desistir antes dele e deixar o usuário sem explicação.
  //
  // O pior caso do backend são 180s: a geração são três chamadas ao LLM, e as
  // duas da dieta rodam em sequência (a segunda usa o que a primeira escolheu),
  // cada uma com teto de até 90s. O treino corre em paralelo com elas.
  //
  // Ou seja: mexer no teto por chamada em backend/src/config/ia.ts mexe neste
  // número. Ver o comentário de `iaTimeoutMs` lá.
  timeout: 210000,
});

/**
 * O token da sessão, em memória.
 *
 * Fica aqui, e não lido do AsyncStorage a cada requisição, por dois motivos: o
 * interceptor ficaria assíncrono e cobraria um acesso a disco por chamada, e o
 * valor mudaria por baixo de uma requisição em voo. Quem persiste é o
 * `sessaoService`; este módulo só carrega a cópia usada no cabeçalho.
 */
let tokenAtual = null;

export function definirToken(token) {
  tokenAtual = token ?? null;
}

api.interceptors.request.use((config) => {
  if (tokenAtual) {
    config.headers.Authorization = `Bearer ${tokenAtual}`;
  }

  return config;
});

/**
 * Avisado quando o servidor recusa o token — expirado, revogado ou de um
 * usuário que não existe mais.
 *
 * É um callback, e não uma navegação feita aqui, porque este módulo não conhece
 * o React Navigation: quem registra é o AppNavigator, que sabe para onde levar
 * o usuário. Sem isso o app ficaria numa tela vazia repetindo 401 em silêncio.
 */
let aoExpirarSessao = null;

export function registrarExpiracaoDeSessao(callback) {
  aoExpirarSessao = callback;
}

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    // Só derruba a sessão se HAVIA uma: um 401 do próprio login é credencial
    // errada, e deslogar ali apagaria a tela de erro antes de o usuário a ler.
    if (erro.response?.status === 401 && tokenAtual) {
      definirToken(null);
      aoExpirarSessao?.();
    }

    return Promise.reject(erro);
  },
);

export default api;
