/**
 * As opções do perfil: níveis de atividade e experiência, objetivos e os chips
 * de restrição.
 *
 * Ficam aqui porque DUAS telas as usam com propósitos diferentes — o onboarding
 * as coleta, a edição de perfil as reapresenta já preenchidas. Duas cópias
 * divergiriam no dia em que alguém reescrevesse uma descrição num arquivo e não
 * no outro, e o usuário veria textos diferentes para a mesma escolha.
 *
 * Os `id` precisam bater EXATAMENTE com os aceitos pelo backend (as tabelas de
 * `perfil.mapper.ts`): são eles que viajam no payload, não os títulos.
 */

export const ACTIVITY_LEVELS = [
  { id: 'sedentario', title: 'Sedentário', desc: 'Pouco ou nenhum exercício' },
  { id: 'leve', title: 'Leve', desc: 'Exercício leve 1–3x/semana' },
  { id: 'moderado', title: 'Moderado', desc: 'Exercício moderado 3–5x/semana' },
  { id: 'intenso', title: 'Intenso', desc: 'Exercício pesado 6–7x/semana' },
  { id: 'atleta', title: 'Atleta', desc: 'Treino muito pesado / 2x ao dia' },
];

export const EXPERIENCE_LEVELS = [
  { id: 'iniciante', title: 'Iniciante', desc: 'Pouca ou nenhuma experiência com treino estruturado' },
  { id: 'intermediario', title: 'Intermediário', desc: 'Treina há alguns meses, conhece os movimentos básicos' },
  { id: 'avancado', title: 'Avançado', desc: 'Treina há anos, domina exercícios técnicos' },
];

export const GOAL_OPTIONS = [
  { id: 'perder', title: 'Perder gordura', desc: 'Déficit calórico' },
  { id: 'manter', title: 'Manter', desc: 'Manutenção calórica' },
  { id: 'ganhar', title: 'Ganhar massa', desc: 'Superávit calórico' },
];

export const DIET_CHIPS = [
  'Lactose',
  'Glúten',
  'Amendoim',
  'Frutos do mar',
  'Vegetariano',
  'Vegano',
  'Ovos',
];

export const PHYS_CHIPS = ['Joelho', 'Ombro', 'Lombar', 'Punho', 'Cotovelo'];
