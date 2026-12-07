/**
 * Texto do aviso legal (RF36) e da política de privacidade (RNF22).
 *
 * Fica em `constants/`, e não dentro da tela, porque é CONTEÚDO e não layout: o
 * aviso legal aparece em dois lugares (o aceite do cadastro e a consulta pelo
 * Perfil) e precisa ser palavra por palavra o mesmo nos dois. Duas cópias
 * divergiriam na primeira revisão do texto, e a que o usuário aceitou deixaria
 * de ser a que ele consegue reler.
 */

export const AVISO_LEGAL = {
  titulo: 'Aviso legal',
  paragrafos: [
    'O BodIA gera sugestões de treino e alimentação a partir dos dados que você informa e de fórmulas descritas na literatura científica de nutrição e treinamento resistido.',
    'Estas sugestões NÃO constituem prescrição médica, nutricional ou de educação física, e não substituem a avaliação de um profissional de saúde habilitado.',
    'Procure um médico antes de iniciar qualquer programa de exercícios, especialmente se você tem alguma condição cardiovascular, metabólica ou ortopédica, se está gestante, ou se tem menos de 18 anos.',
    'Interrompa o exercício e procure atendimento se sentir dor no peito, tontura, falta de ar desproporcional ao esforço ou dor articular aguda.',
    'As metas calóricas e de macronutrientes são estimativas populacionais. O gasto energético real varia entre pessoas, e nenhuma equação o mede — ela o aproxima.',
    'O uso do aplicativo é de sua inteira responsabilidade.',
  ],
};

export const POLITICA_PRIVACIDADE = {
  titulo: 'Política de privacidade',
  paragrafos: [
    'Esta política descreve como o BodIA trata seus dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
    'DADOS COLETADOS. Nome, sobrenome, e-mail e data de nascimento, informados no cadastro. Sexo biológico, peso, altura, percentual de gordura, nível de atividade, nível de experiência, objetivo, disponibilidade semanal e restrições alimentares e físicas, informados no onboarding. Os registros que você faz no dia a dia: água ingerida, refeições marcadas e treinos realizados.',
    'FINALIDADE. Os dados físicos e as restrições são usados exclusivamente para calcular suas metas e montar seu plano. Os registros diários são usados para mostrar seu acompanhamento. Não usamos seus dados para publicidade e não os vendemos.',
    'COMPARTILHAMENTO COM A IA. Para montar o plano, enviamos ao provedor do modelo de linguagem apenas as metas já calculadas e suas restrições — nunca seu nome, e-mail ou qualquer dado que identifique você.',
    'SEGURANÇA. Sua senha é armazenada como hash (bcrypt) e nunca em texto legível: nem a equipe do BodIA consegue lê-la. A comunicação entre o aplicativo e o servidor é feita por HTTPS.',
    'SEUS DIREITOS. Você pode, a qualquer momento, corrigir seus dados pelo Perfil e solicitar a exclusão permanente da conta. A exclusão apaga também seu histórico de peso, hidratação, refeições e treinos, e é irreversível.',
    'RETENÇÃO. Seus dados são mantidos enquanto sua conta existir. Excluída a conta, são removidos do banco de dados.',
  ],
};

/** Projeto acadêmico: não há canal de suporte comercial a divulgar. */
export const CONTATO =
  'O BodIA é um projeto acadêmico (Trabalho de Conclusão de Curso). Dúvidas sobre o tratamento dos seus dados podem ser enviadas ao endereço de contato do repositório do projeto.';
