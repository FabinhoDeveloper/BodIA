import { useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import { useApp } from '../contexts/AppContext';
import { ordemDoDia } from '../constants/semana';
import { colors, fonts } from '../constants/theme';

export default function TreinoScreen({ navigation }) {
  const { sessoes, sessoesFeitas, usuarioId, carregarTreinos } = useApp();

  // Recarrega ao voltar para a aba: cobre a virada da semana com o app aberto
  // (o recorte é do servidor) e o treino feito noutro aparelho.
  useFocusEffect(
    useCallback(() => {
      if (usuarioId) carregarTreinos();
    }, [usuarioId, carregarTreinos]),
  );

  // Um card por DIA, não por sessão: uma sessão pode se repetir na semana
  // (Upper 2x num split de 4 dias), e antes a repetição não aparecia — quem
  // pedia 4 dias de treino via 2 cards.
  const treinosDaSemana = sessoes
    .flatMap((sessao) => (sessao.diasSemana ?? []).map((dia) => ({ sessao, dia })))
    // Ordem cronológica, não por sessão: sem isso a lista sai Segunda, Quinta,
    // Terça, Sexta — agrupada pela sessão que repete, e não pela semana.
    .sort((a, b) => ordemDoDia(a.dia) - ordemDoDia(b.dia));

  // O treino "atual" é o primeiro que ainda falta fazer nesta semana. O que já
  // foi feito vem do servidor (sessoesFeitas), então continua marcado depois de
  // fechar e reabrir o app — antes vivia em memória e sumia.
  const proximo = treinosDaSemana.find(({ sessao }) => !sessoesFeitas.has(sessao.id));

  return (
    <Screen style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Treinos da semana</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('HistoricoTreino')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.historicoLink}>Histórico</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {treinosDaSemana.map(({ sessao, dia }) => {
          const done = sessoesFeitas.has(sessao.id);
          const atual = proximo?.sessao.id === sessao.id && proximo?.dia === dia;
          return (
            <TouchableOpacity
              key={`${sessao.id}-${dia}`}
              style={[styles.card, atual && styles.cardToday]}
              onPress={() => navigation.navigate('TreinoDetalhe', { sessaoId: sessao.id })}
              activeOpacity={0.85}
            >
              <View style={styles.textColumn}>
                <View style={styles.dayRow}>
                  <Text style={styles.dayLabel}>{dia}</Text>
                  {atual ? (
                    <View style={styles.todayBadge}>
                      <Text style={styles.todayBadgeText}>Treino atual</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.workoutTitle}>{sessao.nome}</Text>
                <Text style={styles.workoutMeta}>
                  {sessao.gruposMusculares} · {sessao.exercicios.length} exercícios
                </Text>
              </View>
              <View style={[styles.checkOuter, done && styles.checkOuterDone]}>
                {done ? (
                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M4 12l6 6L20 6"
                      stroke={colors.background}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
  },
  historicoLink: {
    fontFamily: fonts.body500,
    fontSize: 14,
    color: colors.secondary,
  },
  title: {
    fontFamily: fonts.heading700,
    fontSize: 22,
    color: colors.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 8,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  cardToday: {
    borderColor: colors.primary,
  },
  textColumn: {
    flex: 1,
    gap: 4,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dayLabel: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  todayBadge: {
    backgroundColor: 'rgba(200,241,53,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
  },
  todayBadgeText: {
    fontFamily: fonts.body600,
    fontSize: 11,
    color: colors.primary,
  },
  workoutTitle: {
    fontFamily: fonts.heading600,
    fontSize: 16,
    color: colors.textPrimary,
  },
  workoutMeta: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  checkOuter: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#2A2A32',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkOuterDone: {
    borderColor: 'transparent',
    backgroundColor: colors.primary,
  },
});
