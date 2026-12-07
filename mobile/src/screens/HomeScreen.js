import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Rect, Line, Path } from 'react-native-svg';

import Screen from '../components/Screen';
import ProgressBar from '../components/ProgressBar';
import ChevronRight from '../components/ChevronRight';
import AvisoConquista from '../components/AvisoConquista';
import { useApp } from '../contexts/AppContext';
import { DIAS_DA_SEMANA } from '../constants/semana';
import { colors, fonts } from '../constants/theme';

/**
 * Elogios sorteados a cada registro. São vários porque o mesmo texto repetido a
 * cada copo d'água deixa de ser incentivo e vira ruído.
 */
const ELOGIOS = ['Boa!', 'Isso aí!', 'Mandou bem!', 'Continue assim!', 'Mais um!'];

function sortearElogio() {
  return ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)];
}

/** Ícone de gota — usado no aviso de registro. */
function IconeGota({ cor }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3s6 6.2 6 10.2a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"
        stroke={cor}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function HomeScreen({ navigation }) {
  const {
    plano,
    sessoes,
    sessoesFeitas,
    hidratacao,
    dieta,
    usuarioId,
    addWater,
    desfazerAgua,
    carregarHidratacao,
    carregarDieta,
    carregarTreinos,
  } = useApp();

  // Parabéns transitório: o próprio AvisoConquista se encarrega de expirar.
  const [aviso, setAviso] = useState(null);

  // Recarrega ao voltar para a Home: cobre a virada da meia-noite com o app
  // aberto (o dia e a semana são recortados no servidor) e o registro feito
  // noutro aparelho.
  useFocusEffect(
    useCallback(() => {
      if (!usuarioId) return;
      carregarHidratacao();
      carregarDieta();
      carregarTreinos();
    }, [usuarioId, carregarHidratacao, carregarDieta, carregarTreinos]),
  );

  // O id força o AvisoConquista a remontar, e com isso a animação recomeça
  // mesmo quando duas mensagens seguidas têm o mesmo texto.
  const mostrarAviso = useCallback((novo) => setAviso({ ...novo, id: Date.now() }), []);

  const registrarAgua = useCallback(
    async (ml) => {
      const resultado = await addWater(ml);
      // null = a gravação falhou e o Alert já avisou. Parabenizar aqui seria
      // elogiar o usuário por água que o servidor não guardou.
      if (!resultado) return;

      if (resultado.bateuMeta) {
        mostrarAviso({
          tipo: 'meta',
          titulo: 'Meta do dia batida!',
          detalhe: `${resultado.totalMl} ml de hidratação. Excelente trabalho!`,
        });
        return;
      }

      mostrarAviso({
        tipo: 'registro',
        titulo: `${sortearElogio()} +${resultado.volumeMl} ml registrados`,
        detalhe:
          resultado.restanteMl > 0
            ? `Faltam ${resultado.restanteMl} ml para a meta de hoje.`
            : 'Você já passou da meta de hoje.',
      });
    },
    [addWater, mostrarAviso],
  );

  const desfazer = useCallback(async () => {
    // O elogio anterior deixa de valer no instante em que a água sai.
    setAviso(null);
    await desfazerAgua();
  }, [desfazerAgua]);

  if (!plano) return null;

  const metas = plano.dieta.metas;
  // Quem soma é o backend: uma refeição marcada antes de o plano ser
  // regenerado pertence à ficha antiga, que o app não tem mais em mãos.
  const consumido = dieta?.consumido ?? null;
  const metasDieta = dieta?.metas ?? null;

  // A meta cai para a do plano enquanto a hidratação não chega, para o card
  // já nascer com o denominador certo.
  const metaAguaMl = hidratacao?.metaMl ?? metas.aguaMl;
  const podeDesfazer = !!hidratacao?.registros?.length;
  // Estado, não momento: o selo continua no card enquanto o dia estiver
  // completo, inclusive depois de fechar e reabrir o app. Quem comemora a
  // travessia é o aviso, que aparece uma vez só.
  const metaConcluida = !!hidratacao && hidratacao.totalMl >= metaAguaMl;

  const aguaPct = hidratacao ? (hidratacao.totalMl / metaAguaMl) * 100 : 0;
  const caloriasAlvo = metasDieta?.kcal ?? metas.calorias;
  const calPct = consumido ? (consumido.kcal / caloriasAlvo) * 100 : 0;

  // O treino de hoje é o que a ficha marca para o dia da semana corrente. Só
  // quando hoje é dia de descanso é que cai no primeiro pendente — antes era
  // sempre o primeiro pendente, o que ignorava a agenda inteira.
  const diaDeHoje = DIAS_DA_SEMANA[new Date().getDay()];
  const treinoDeHoje =
    sessoes.find((sessao) => (sessao.diasSemana ?? []).includes(diaDeHoje)) ??
    sessoes.find((sessao) => !sessoesFeitas.has(sessao.id)) ??
    sessoes[0];

  const hoje = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <Screen style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View>
          <Text style={styles.dateLabel}>{hoje}</Text>
          <Text style={styles.greeting}>Olá, {plano.usuario.nome}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.tituloComSelo}>
              <Text style={styles.cardTitle}>Hidratação</Text>
              {metaConcluida ? (
                // Sem texto: o rótulo de acessibilidade é o que sobra para
                // quem usa leitor de tela, já que o ícone sozinho não fala.
                <View
                  style={styles.selo}
                  accessibilityLabel="Meta de hidratação concluída"
                  accessibilityRole="image"
                >
                  <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M4 12l6 6L20 6"
                      stroke={colors.primary}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
              ) : null}
            </View>
            <Text style={styles.cardMeta}>
              {/* Traço, e não 0, enquanto não carregou: um zero pareceria
                  consumo real e faria a barra mentir por um instante. */}
              {hidratacao ? hidratacao.totalMl : '—'} / {metaAguaMl} ml
            </Text>
          </View>
          <ProgressBar progress={aguaPct} trackColor={colors.background} />
          <View style={styles.waterButtonsRow}>
            <TouchableOpacity
              style={[styles.waterButtonBase, styles.waterButton]}
              onPress={() => registrarAgua(250)}
            >
              <Text style={styles.waterButtonText}>+250 ml</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.waterButtonBase, styles.waterButton]}
              onPress={() => registrarAgua(500)}
            >
              <Text style={styles.waterButtonText}>+500 ml</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.waterButtonBase,
                styles.undoButton,
                !podeDesfazer && styles.undoButtonOff,
              ]}
              onPress={desfazer}
              disabled={!podeDesfazer}
              accessibilityLabel="Desfazer último registro de água"
            >
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M9 14L4 9l5-5M4 9h9a6 6 0 0 1 0 12h-3"
                  stroke={podeDesfazer ? colors.textPrimary : colors.textSecondary}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </TouchableOpacity>
          </View>
          {aviso ? (
            <AvisoConquista
              key={aviso.id}
              aviso={aviso}
              icone={<IconeGota cor={colors.primary} />}
              onFim={() => setAviso(null)}
            />
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Calorias</Text>
            <Text style={styles.cardMeta}>
              {consumido ? consumido.kcal : '—'} / {caloriasAlvo} kcal
            </Text>
          </View>
          <ProgressBar progress={calPct} trackColor={colors.background} />
          <View style={styles.macrosRow}>
            <View style={styles.macroColumn}>
              <Text style={styles.macroLabel}>Proteína</Text>
              <Text style={styles.macroValue}>
                {consumido ? consumido.proteinaG : '—'}g / {metasDieta?.proteinaG ?? metas.proteinaG}g
              </Text>
            </View>
            <View style={styles.macroColumn}>
              <Text style={styles.macroLabel}>Carboidrato</Text>
              <Text style={styles.macroValue}>
                {consumido ? consumido.carboidratoG : '—'}g /{' '}
                {metasDieta?.carboidratoG ?? metas.carboidratoG}g
              </Text>
            </View>
            <View style={styles.macroColumn}>
              <Text style={styles.macroLabel}>Gordura</Text>
              <Text style={styles.macroValue}>
                {consumido ? consumido.gorduraG : '—'}g / {metasDieta?.gorduraG ?? metas.gorduraG}g
              </Text>
            </View>
          </View>
        </View>

        {treinoDeHoje ? (
          <TouchableOpacity
            style={styles.workoutCard}
            onPress={() => navigation.navigate('TreinoDetalhe', { sessaoId: treinoDeHoje.id })}
            activeOpacity={0.85}
          >
            <View style={styles.workoutIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Rect x={2} y={9} width={3} height={6} rx={1} fill={colors.primary} />
                <Rect x={19} y={9} width={3} height={6} rx={1} fill={colors.primary} />
                <Line
                  x1={8}
                  y1={12}
                  x2={16}
                  y2={12}
                  stroke={colors.primary}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
                <Rect x={5} y={7} width={3} height={10} rx={1} fill={colors.primary} />
                <Rect x={16} y={7} width={3} height={10} rx={1} fill={colors.primary} />
              </Svg>
            </View>
            <View style={styles.workoutTextColumn}>
              <Text style={styles.cardTitle}>{treinoDeHoje.nome}</Text>
              <Text style={styles.cardMeta}>
                {treinoDeHoje.gruposMusculares} · {treinoDeHoje.exercicios.length} exercícios
              </Text>
            </View>
            <ChevronRight />
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 16,
    gap: 18,
  },
  dateLabel: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  greeting: {
    fontFamily: fonts.heading700,
    fontSize: 24,
    color: colors.textPrimary,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: fonts.heading600,
    fontSize: 14,
    color: colors.textPrimary,
  },
  cardMeta: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  waterButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tituloComSelo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Círculo, não pílula: sem texto dentro, largura e altura iguais.
  selo: {
    width: 20,
    height: 20,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(200,241,53,0.15)',
  },
  waterButtonBase: {
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterButton: {
    flex: 1,
  },
  // Largura fixa: o desfazer é ação secundária e não disputa espaço com os dois
  // botões de registrar.
  //
  // Não usa `flex: 0` de propósito. No React Native Web isso vira o CSS
  // `flex: 0 1 0%`, cujo flex-basis de 0% anula o width e deixa o botão com
  // zero pixel de largura — invisível, mas ainda no DOM. Declarar só a largura,
  // sem tocar em flex, se comporta igual no nativo e na web.
  undoButton: {
    width: 48,
  },
  undoButtonOff: {
    opacity: 0.4,
  },
  waterButtonText: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textPrimary,
  },
  macrosRow: {
    flexDirection: 'row',
    gap: 16,
  },
  macroColumn: {
    flex: 1,
    gap: 4,
  },
  macroLabel: {
    fontFamily: fonts.body400,
    fontSize: 11,
    color: colors.textSecondary,
  },
  macroValue: {
    fontFamily: fonts.heading600,
    fontSize: 12,
    color: colors.textPrimary,
  },
  workoutCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  workoutIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(200,241,53,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutTextColumn: {
    flex: 1,
    gap: 2,
  },
});
