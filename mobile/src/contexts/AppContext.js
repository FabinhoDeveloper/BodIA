import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { definirToken } from '../services/api';
import { buscarPlano } from '../services/usuarioService';
import { buscarHidratacao, registrarAgua, removerAgua } from '../services/hidratacaoService';
import {
  buscarRefeicoes,
  desmarcarRefeicao,
  marcarRefeicao,
} from '../services/refeicaoService';
import { limparSessao, salvarSessao } from '../services/sessaoService';
import { abrirTreino, buscarTreinos, concluirTreino } from '../services/treinoService';

export function formatElapsed(totalSec) {
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * O piso da faixa prescrita ("8-12" → 8), usado para pré-preencher o campo de
 * repetições.
 *
 * Pré-preencher é o que evita a série marcada como feita chegar ao servidor sem
 * repetições — que ele recusa, com razão: uma série sem repetição não é série.
 * O piso, e não o teto, porque errar para menos subestima o volume registrado, e
 * errar para mais o inventa. O campo continua editável.
 */
export function repeticoesSugeridas(prescricao) {
  const primeiro = String(prescricao ?? '').match(/\d+/);
  return primeiro ? primeiro[0] : '';
}

/**
 * O treino EM ANDAMENTO — as séries digitadas, o cronômetro, o descanso.
 *
 * Isto é rascunho, não registro: só vira dado quando o usuário finaliza e o
 * backend grava. Fechar o app no meio de um treino perde o que foi digitado, e
 * é uma perda aceita — persistir cada tecla exigiria uma rota por série.
 *
 * O que JÁ FOI FEITO não está aqui: mora em `treinos`, carregado da API, junto
 * de `hidratacao` e `dieta`. A regra é uma só — estado que o backend persiste
 * não entra em `registro`.
 *
 * O PLANO (treinos, refeições, metas) também não está aqui: vem da API.
 */
const registroInicial = {
  sessaoAtivaId: null,
  sessaoAtiva: null,
  resumo: null,
};

const AppContext = createContext(undefined);

export function AppProvider({ children }) {
  // Plano vindo da API. Null enquanto não foi carregado.
  const [plano, setPlano] = useState(null);
  const [usuarioId, setUsuarioIdState] = useState(null);
  const [registro, setRegistro] = useState(registroInicial);
  // Hidratação do dia, vinda da API: { dia, totalMl, metaMl, registros }.
  // null enquanto não carregou OU se a busca falhou — a Home mostra "—" nesse
  // caso, em vez de fingir um zero que pareceria consumo real.
  const [hidratacao, setHidratacao] = useState(null);
  // Refeições marcadas hoje, vindas da API:
  // { dia, registros, consumido, metas, totalRefeicoes }. null enquanto não
  // carregou OU se a busca falhou — as telas mostram "—" nesse caso, em vez de
  // um zero que pareceria consumo real.
  const [dieta, setDieta] = useState(null);
  // Treinos concluídos na semana corrente, vindos da API:
  // { de, ate, treinos: [...] }. null enquanto não carregou OU se a busca
  // falhou — as telas mostram os cards desmarcados, o que é o estado neutro.
  const [treinos, setTreinos] = useState(null);

  /**
   * Abre a sessão: token em memória (para o interceptor do axios), token e id no
   * dispositivo (para reabrir o app já logado) e id no estado (para as telas).
   *
   * O token entra no `api` ANTES de qualquer await: se a gravação no disco
   * falhar, a sessão desta execução continua funcionando — o preço é ter de
   * logar de novo na próxima abertura, não perder a de agora.
   */
  const iniciarSessao = useCallback(async (id, token) => {
    definirToken(token);
    setUsuarioIdState(id);
    await salvarSessao(id, token);
  }, []);

  const encerrarSessao = useCallback(async () => {
    definirToken(null);
    setUsuarioIdState(null);
    await limparSessao();
  }, []);

  /**
   * NUNCA rejeita, de propósito: o AppNavigator derruba a sessão no catch da
   * restauração, e uma falha ao buscar a água não pode deslogar o usuário.
   */
  const carregarHidratacao = useCallback(async () => {
    try {
      setHidratacao(await buscarHidratacao());
    } catch {
      setHidratacao(null);
    }
  }, []);

  /** Nunca rejeita, pela mesma razão de carregarHidratacao. */
  const carregarDieta = useCallback(async () => {
    try {
      setDieta(await buscarRefeicoes());
    } catch {
      setDieta(null);
    }
  }, []);

  /** Nunca rejeita, pela mesma razão de carregarHidratacao. */
  const carregarTreinos = useCallback(async () => {
    try {
      setTreinos(await buscarTreinos());
    } catch {
      setTreinos(null);
    }
  }, []);

  const carregarPlano = useCallback(async () => {
    const dados = await buscarPlano();
    setPlano(dados);
    // Sem await: a tela não precisa esperar os registros para abrir, e nenhuma
    // das duas chamadas rejeita. Fica aqui para existir UM ponto de carga —
    // antes o AppNavigator, o Login e o PlanoResumo buscavam cada um por si.
    carregarHidratacao();
    carregarDieta();
    carregarTreinos();
    return dados;
  }, [carregarHidratacao, carregarDieta, carregarTreinos]);

  const sessoes = useMemo(() => plano?.treino.sessoes ?? [], [plano]);

  /**
   * Quais sessões já foram feitas nesta semana.
   *
   * DERIVADO de `treinos`, e não um campo à parte vindo da API: duas cópias do
   * mesmo fato divergem — é a mesma razão pela qual a resposta de refeição não
   * traz um `refeicoesFeitas`.
   */
  const sessoesFeitas = useMemo(
    () => new Set((treinos?.treinos ?? []).map((treino) => treino.sessaoTreinoId)),
    [treinos],
  );
  const refeicoes = useMemo(() => plano?.dieta.refeicoes ?? [], [plano]);

  const acharSessao = useCallback(
    (sessaoId) => sessoes.find((sessao) => sessao.id === sessaoId),
    [sessoes],
  );

  const acharExercicio = useCallback((exercicioSessaoId) => {
    for (const sessao of sessoes) {
      const exercicio = sessao.exercicios.find((e) => e.id === exercicioSessaoId);
      if (exercicio) return exercicio;
    }
    return null;
  }, [sessoes]);

  /**
   * Soma na tela ANTES da resposta: esperar a rede a cada copo d'água deixaria
   * o botão com atraso visível. Se a chamada falhar, desfaz o que somou e
   * avisa — a barra nunca pode ficar mostrando água que o servidor não gravou.
   *
   * O desfazer é a subtração do MESMO valor, e não a volta a um retrato
   * anterior: assim continua certo mesmo que outra atualização entre no meio.
   */
  const addWater = useCallback(async (ml) => {
    if (!usuarioId) return null;

    // Guardado ANTES de mexer no estado: é o que permite saber se este copo foi
    // o que cruzou a meta, e não apenas se o dia está completo — sem isso, todo
    // registro depois da meta comemoraria de novo.
    const totalAntes = hidratacao?.totalMl ?? 0;

    setHidratacao((prev) => (prev ? { ...prev, totalMl: prev.totalMl + ml } : prev));

    try {
      const atualizado = await registrarAgua(ml);
      setHidratacao(atualizado);

      // O veredito sai do total do SERVIDOR, não do que a tela somou na hora:
      // a soma otimista é palpite, a resposta é o fato.
      return {
        volumeMl: ml,
        totalMl: atualizado.totalMl,
        restanteMl: Math.max(atualizado.metaMl - atualizado.totalMl, 0),
        bateuMeta: totalAntes < atualizado.metaMl && atualizado.totalMl >= atualizado.metaMl,
      };
    } catch {
      setHidratacao((prev) => (prev ? { ...prev, totalMl: prev.totalMl - ml } : prev));
      Alert.alert('Não foi possível registrar', 'Verifique sua conexão e tente de novo.');
      // null = nada foi gravado, então a tela não deve parabenizar ninguém.
      return null;
    }
  }, [usuarioId, hidratacao]);

  /** Desfaz o último registro do dia — mesma mecânica otimista do addWater. */
  const desfazerAgua = useCallback(async () => {
    const alvo = hidratacao?.registros?.[hidratacao.registros.length - 1];
    if (!usuarioId || !alvo) return;

    setHidratacao((prev) =>
      prev
        ? {
            ...prev,
            totalMl: prev.totalMl - alvo.volumeMl,
            registros: prev.registros.filter((r) => r.id !== alvo.id),
          }
        : prev,
    );

    try {
      setHidratacao(await removerAgua(alvo.id));
    } catch {
      setHidratacao((prev) =>
        prev
          ? {
              ...prev,
              totalMl: prev.totalMl + alvo.volumeMl,
              registros: [...prev.registros, alvo],
            }
          : prev,
      );
      Alert.alert('Não foi possível desfazer', 'Verifique sua conexão e tente de novo.');
    }
  }, [usuarioId, hidratacao]);

  /**
   * Marca ou desmarca uma refeição, com a mesma mecânica otimista do addWater:
   * a tela muda na hora e, se a chamada falhar, o efeito é desfeito.
   *
   * O desfazer é a operação INVERSA EXATA (somar/subtrair os macros daquela
   * refeição, tirar/repor o registro), e não a volta a um retrato anterior do
   * estado — assim continua certo mesmo que outra atualização entre no meio.
   *
   * Devolve o que a tela precisa para parabenizar, ou null quando nada foi
   * gravado.
   */
  const toggleRefeicao = useCallback(
    async (refeicaoId) => {
      if (!usuarioId || !dieta) return null;

      const prescrita = refeicoes.find((r) => r.id === refeicaoId);
      if (!prescrita) return null;

      const jaFeita = dieta.registros.some((r) => r.refeicaoId === refeicaoId);
      const sinal = jaFeita ? -1 : 1;

      // Guardado ANTES de mexer no estado: é o que distingue "fechou o dia
      // agora" de "o dia já estava fechado" — sem isso, toda marcação depois da
      // última comemoraria de novo.
      const feitasAntes = dieta.registros.length;

      const aplicar = (fator) => (prev) => {
        if (!prev) return prev;

        const registros =
          fator > 0
            ? [
                ...prev.registros,
                {
                  // Id provisório: some na reconciliação com a resposta.
                  id: `otimista-${refeicaoId}`,
                  refeicaoId,
                  registradoEm: new Date().toISOString(),
                  refeicao: prescrita,
                },
              ]
            : prev.registros.filter((r) => r.refeicaoId !== refeicaoId);

        return {
          ...prev,
          registros,
          consumido: {
            kcal: prev.consumido.kcal + fator * prescrita.kcal,
            proteinaG: prev.consumido.proteinaG + fator * prescrita.proteinaG,
            carboidratoG: prev.consumido.carboidratoG + fator * prescrita.carboidratoG,
            gorduraG: prev.consumido.gorduraG + fator * prescrita.gorduraG,
          },
        };
      };

      setDieta(aplicar(sinal));

      try {
        const atualizado = jaFeita
          ? await desmarcarRefeicao(refeicaoId)
          : await marcarRefeicao(refeicaoId);

        setDieta(atualizado);

        // O veredito sai do total do SERVIDOR, não do que a tela somou na hora.
        const feitasDepois = atualizado.registros.length;

        return {
          nome: prescrita.nome,
          feita: !jaFeita,
          restantes: Math.max(atualizado.totalRefeicoes - feitasDepois, 0),
          completouDia:
            !jaFeita &&
            feitasAntes < atualizado.totalRefeicoes &&
            feitasDepois >= atualizado.totalRefeicoes,
        };
      } catch {
        setDieta(aplicar(-sinal));
        Alert.alert(
          jaFeita ? 'Não foi possível desmarcar' : 'Não foi possível registrar',
          'Verifique sua conexão e tente de novo.',
        );
        return null;
      }
    },
    [usuarioId, dieta, refeicoes],
  );

  /**
   * Abre o treino: no servidor primeiro, depois na tela.
   *
   * A abertura precisa acontecer AGORA, e não ao finalizar, porque é
   * `iniciadoEm` que mede a duração — mandar tudo no fim obrigaria o servidor a
   * confiar num cronômetro enviado pelo app.
   *
   * Sem escrita otimista, ao contrário da água: aqui o resultado da chamada é
   * necessário (o `registroTreinoId` que o finalizar usa), e o usuário já espera
   * um instante ao tocar "Começar". Devolve `false` quando não deu — a tela não
   * navega.
   */
  const startWorkoutSession = useCallback(
    async (sessaoId) => {
      const sessao = acharSessao(sessaoId);
      if (!sessao) return false;

      let registroTreinoId;

      try {
        // Idempotente do lado do servidor: voltar para a sessão já aberta
        // continua o mesmo treino em vez de começar outro.
        ({ id: registroTreinoId } = await abrirTreino(sessaoId));
      } catch {
        Alert.alert(
          'Não foi possível começar o treino',
          'Verifique sua conexão e tente de novo.',
        );
        return false;
      }

      setRegistro((prev) => {
        // Rascunho preservado: quem sai da tela e volta não perde o que digitou.
        if (prev.sessaoAtiva && prev.sessaoAtivaId === sessaoId) {
          return { ...prev, sessaoAtiva: { ...prev.sessaoAtiva, registroTreinoId } };
        }

        // Uma linha de input por série prescrita.
        const exercicios = sessao.exercicios.map((exercicio, index) => ({
          id: exercicio.id,
          expanded: index === 0,
          setsData: Array.from({ length: exercicio.series }, () => ({
            // Pré-preenche com a carga da última vez, quando houver.
            peso: exercicio.ultimoPesoKg != null ? String(exercicio.ultimoPesoKg) : '',
            // E com o piso da faixa prescrita: uma série marcada como feita
            // sem repetições seria recusada pelo servidor.
            reps: repeticoesSugeridas(exercicio.repeticoes),
            done: false,
          })),
        }));

        return {
          ...prev,
          sessaoAtivaId: sessaoId,
          sessaoAtiva: {
            registroTreinoId,
            exercicios,
            elapsedSec: 0,
            rest: { active: false, remaining: 0 },
          },
        };
      });

      return true;
    },
    [acharSessao],
  );

  const toggleSetDone = useCallback((exercicioId, setIndex) => {
    setRegistro((prev) => {
      const sessao = prev.sessaoAtiva;
      if (!sessao) return prev;

      let exercicios = sessao.exercicios.map((exercicio) => {
        if (exercicio.id !== exercicioId) return exercicio;
        const setsData = exercicio.setsData.map((set, index) =>
          index === setIndex ? { ...set, done: !set.done } : set,
        );
        return { ...exercicio, setsData };
      });

      const exercicio = exercicios.find((e) => e.id === exercicioId);
      const acabouDeConcluir = exercicio.setsData[setIndex].done;
      const todasFeitas = exercicio.setsData.every((set) => set.done);

      let rest = sessao.rest;
      if (acabouDeConcluir && !todasFeitas) {
        const doPlano = acharExercicio(exercicioId);
        rest = { active: true, remaining: doPlano?.descansoSegundos ?? 60, exercicioId };
      } else if (acabouDeConcluir && todasFeitas && rest?.exercicioId === exercicioId) {
        rest = { active: false, remaining: 0 };
      }

      if (todasFeitas) {
        exercicios = exercicios.map((e) => (e.id === exercicioId ? { ...e, expanded: false } : e));
        const proximo = exercicios.find((e) => !e.setsData.every((set) => set.done));
        if (proximo) {
          exercicios = exercicios.map((e) => (e.id === proximo.id ? { ...e, expanded: true } : e));
        }
      }

      return { ...prev, sessaoAtiva: { ...sessao, exercicios, rest } };
    });
  }, [acharExercicio]);

  const finishExerciseAll = useCallback((exercicioId) => {
    setRegistro((prev) => {
      const sessao = prev.sessaoAtiva;
      if (!sessao) return prev;

      let exercicios = sessao.exercicios.map((exercicio) =>
        exercicio.id === exercicioId
          ? {
              ...exercicio,
              setsData: exercicio.setsData.map((set) => ({ ...set, done: true })),
              expanded: false,
            }
          : exercicio,
      );

      const proximo = exercicios.find((e) => !e.setsData.every((set) => set.done));
      if (proximo) {
        exercicios = exercicios.map((e) => (e.id === proximo.id ? { ...e, expanded: true } : e));
      }

      return { ...prev, sessaoAtiva: { ...sessao, exercicios } };
    });
  }, []);

  const toggleExpandExercise = useCallback((exercicioId) => {
    setRegistro((prev) => {
      const sessao = prev.sessaoAtiva;
      if (!sessao) return prev;

      const exercicios = sessao.exercicios.map((exercicio) => ({
        ...exercicio,
        expanded: exercicio.id === exercicioId ? !exercicio.expanded : false,
      }));

      return { ...prev, sessaoAtiva: { ...sessao, exercicios } };
    });
  }, []);

  const updateSetField = useCallback((exercicioId, setIndex, campo, valor) => {
    setRegistro((prev) => {
      const sessao = prev.sessaoAtiva;
      if (!sessao) return prev;

      const exercicios = sessao.exercicios.map((exercicio) =>
        exercicio.id === exercicioId
          ? {
              ...exercicio,
              setsData: exercicio.setsData.map((set, index) =>
                index === setIndex ? { ...set, [campo]: valor } : set,
              ),
            }
          : exercicio,
      );

      return { ...prev, sessaoAtiva: { ...sessao, exercicios } };
    });
  }, []);

  const addRestSeconds = useCallback((segundos) => {
    setRegistro((prev) => ({
      ...prev,
      sessaoAtiva: {
        ...prev.sessaoAtiva,
        rest: { ...prev.sessaoAtiva.rest, remaining: prev.sessaoAtiva.rest.remaining + segundos },
      },
    }));
  }, []);

  const skipRest = useCallback(() => {
    setRegistro((prev) => ({
      ...prev,
      sessaoAtiva: { ...prev.sessaoAtiva, rest: { active: false, remaining: 0 } },
    }));
  }, []);

  const tickSession = useCallback(() => {
    setRegistro((prev) => {
      const sessao = prev.sessaoAtiva;
      if (!sessao) return prev;

      let rest = sessao.rest;
      if (rest?.active && rest.remaining > 0) {
        rest = { ...rest, remaining: rest.remaining - 1 };
      }

      return { ...prev, sessaoAtiva: { ...sessao, elapsedSec: sessao.elapsedSec + 1, rest } };
    });
  }, []);

  /**
   * Fecha o treino: manda as séries feitas ao servidor e guarda o resumo que ele
   * devolve.
   *
   * O resumo vem do SERVIDOR, e não somado aqui, pela mesma razão do
   * `dieta.consumido`: quem reabrir esse treino no histórico daqui a uma semana
   * não tem as séries em mãos, e duas implementações da mesma soma divergem.
   *
   * Devolve `false` quando nada foi gravado — a tela não navega para o resumo,
   * e o rascunho continua ali para o usuário tentar de novo. Escrita otimista
   * aqui seria pior que a espera: um treino "concluído" que o servidor recusou
   * sumiria do histórico na próxima abertura do app.
   */
  const finishSession = useCallback(async () => {
    const sessao = registro.sessaoAtiva;
    if (!sessao) return false;

    // Só a série FEITA e com repetições vira registro: as demais são linhas de
    // input que o usuário não usou.
    const series = sessao.exercicios.flatMap((exercicio) =>
      exercicio.setsData
        .map((set, ordem) => ({ set, ordem }))
        .filter(({ set }) => set.done && Number(set.reps) > 0)
        .map(({ set, ordem }) => ({
          exercicioSessaoId: exercicio.id,
          ordem,
          repeticoes: Number(set.reps),
          // Peso corporal não tem carga — nulo, e não zero, que seria um peso.
          pesoKg: Number(set.peso) > 0 ? Number(set.peso) : null,
        })),
    );

    if (series.length === 0) {
      Alert.alert(
        'Nenhuma série registrada',
        'Marque pelo menos uma série, com o número de repetições, antes de finalizar.',
      );
      return false;
    }

    let semana;

    try {
      semana = await concluirTreino(sessao.registroTreinoId, series);
    } catch {
      Alert.alert(
        'Não foi possível finalizar o treino',
        'Verifique sua conexão e tente de novo — o que você registrou continua aqui.',
      );
      return false;
    }

    setTreinos(semana);

    const concluido = semana.treinos.find(
      (treino) => treino.id === sessao.registroTreinoId,
    );

    setRegistro((prev) => ({
      ...prev,
      resumo: {
        sessaoId: prev.sessaoAtivaId,
        duracao: formatElapsed(concluido?.duracaoSegundos ?? sessao.elapsedSec),
        series: concluido?.totalSeries ?? series.length,
        volume: concluido?.volumeKg ?? 0,
      },
      sessaoAtiva: null,
      sessaoAtivaId: null,
    }));

    return true;
  }, [registro.sessaoAtiva]);

  const resetApp = useCallback(() => {
    setPlano(null);
    encerrarSessao();
    setRegistro(registroInicial);
    setHidratacao(null);
    setDieta(null);
    setTreinos(null);
  }, [encerrarSessao]);

  const value = useMemo(
    () => ({
      plano,
      setPlano,
      carregarPlano,
      usuarioId,
      iniciarSessao,
      registro,
      hidratacao,
      carregarHidratacao,
      dieta,
      carregarDieta,
      treinos,
      carregarTreinos,
      sessoes,
      sessoesFeitas,
      refeicoes,
      acharSessao,
      addWater,
      desfazerAgua,
      toggleRefeicao,
      startWorkoutSession,
      toggleSetDone,
      finishExerciseAll,
      toggleExpandExercise,
      updateSetField,
      addRestSeconds,
      skipRest,
      tickSession,
      finishSession,
      resetApp,
    }),
    [
      plano,
      carregarPlano,
      usuarioId,
      iniciarSessao,
      registro,
      hidratacao,
      carregarHidratacao,
      dieta,
      carregarDieta,
      treinos,
      carregarTreinos,
      sessoes,
      sessoesFeitas,
      refeicoes,
      acharSessao,
      addWater,
      desfazerAgua,
      toggleRefeicao,
      startWorkoutSession,
      toggleSetDone,
      finishExerciseAll,
      toggleExpandExercise,
      updateSetField,
      addRestSeconds,
      skipRest,
      tickSession,
      finishSession,
      resetApp,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
