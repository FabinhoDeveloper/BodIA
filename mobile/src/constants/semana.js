/**
 * Os dias da semana, na ordem em que aparecem.
 *
 * Ficam aqui porque duas telas precisam deles com propósitos diferentes:
 * a Home descobre o dia de hoje (índice igual ao de `Date.getDay()`, domingo =
 * 0) e a de Treino ordena os cards da semana. Duas cópias divergiriam no dia
 * em que alguém acentuasse "Terça" de um jeito num arquivo e de outro noutro.
 *
 * Os nomes precisam bater EXATAMENTE com DIAS_POR_QUANTIDADE em
 * `plano.mapper.ts` no backend — é de lá que vem o valor comparado.
 */
export const DIAS_DA_SEMANA = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
];

/** Posição do dia na semana, para ordenar. Dia desconhecido vai para o fim. */
export function ordemDoDia(dia) {
  const indice = DIAS_DA_SEMANA.indexOf(dia);
  return indice === -1 ? DIAS_DA_SEMANA.length : indice;
}
