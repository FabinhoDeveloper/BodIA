import { useState } from 'react';
import { View, Text, Alert, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import ChevronRight from '../components/ChevronRight';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import { confirmarCadastro } from '../services/onboardingService';
import { colors, fonts } from '../constants/theme';

// Card de conferência (RF22) na revisão do plano: ferramenta de teste, não
// tela de usuário. Mude para true/false à vontade em desenvolvimento; em build
// de release (__DEV__ === false) ele nunca aparece, e o bundler descarta o
// trecho como código morto.
const MOSTRAR_CONFERENCIA = __DEV__ && true;

export default function PlanoResumoScreen({ navigation, route }) {
  const { iniciarSessao, carregarPlano } = useApp();
  const payload = route.params?.payload ?? null;
  // Vem por parâmetro, e não do contexto, porque este é o formato da GERAÇÃO —
  // diferente do formato da consulta que o contexto guarda.
  const plano = route.params?.planoGerado ?? null;
  // A conferência dos dois validadores (RF22). Pode faltar quando a tela é
  // reaberta a partir de um plano guardado por uma versão anterior do app.
  const conferencia = route.params?.conferencia ?? null;

  const [salvando, setSalvando] = useState(false);
  // Quais sessões estão abertas. Estado local, e não no AppContext: é
  // apresentação de uma tela que dura poucos segundos, e o contexto é consumido
  // por quase todas as telas — pôr isso lá faria todas re-renderizarem a cada
  // toque.
  const [abertas, setAbertas] = useState(() => new Set());

  const alternarSessao = (nome) => {
    setAbertas((anterior) => {
      const proxima = new Set(anterior);
      if (proxima.has(nome)) proxima.delete(nome);
      else proxima.add(nome);
      return proxima;
    });
  };

  // Confirmar é o momento em que o cadastro vira dado: nada foi gravado até
  // aqui, então quem desiste na revisão não deixa lixo no banco.
  const irParaApp = async () => {
    if (salvando) return;

    setSalvando(true);
    try {
      if (payload && plano) {
        const { token, usuario } = await confirmarCadastro({ ...payload, plano });

        // A sessão precisa existir ANTES do carregarPlano: é ela que põe o token
        // no cabeçalho, e sem ele a busca do plano volta 401.
        await iniciarSessao(usuario.usuarioId, token);

        // Recarrega do banco: esta tela exibe o formato devolvido pela geração,
        // e as telas principais consomem o formato da consulta — que traz ids,
        // dados do usuário e as metas em outro lugar.
        await carregarPlano();
      }
      // Substitui a pilha inteira: voltar para o cadastro não faz mais sentido.
      navigation.reset({ index: 0, routes: [{ name: 'MainApp' }] });
    } catch (error) {
      Alert.alert(
        'Erro ao salvar seu cadastro',
        `Não foi possível salvar.\n\n${error.message}`,
      );
    } finally {
      setSalvando(false);
    }
  };

  // Esta tela exibe o plano recém-gerado (formato do POST /api/onboarding),
  // antes de ele virar cadastro.
  if (!plano) return null;

  const metas = plano.metas;
  const sessoes = plano.treino.sessoes;
  const refeicoes = plano.dieta.refeicoes;
  const diasLabel = plano.treino.diasPorSemana;

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4 12l6 6L20 6"
              stroke={colors.primary}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
        <Text style={styles.title}>Seu plano está pronto</Text>
        <Text style={styles.subtitle}>Confira o resumo antes de começar</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Treino · {diasLabel} dias/semana</Text>
          {sessoes.map((sessao) => {
            const aberta = abertas.has(sessao.nome);

            return (
              <View key={sessao.nome} style={styles.workoutCard}>
                <TouchableOpacity
                  style={styles.workoutHeader}
                  onPress={() => alternarSessao(sessao.nome)}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel={`${aberta ? 'Recolher' : 'Expandir'} ${sessao.nome}`}
                >
                  <View style={styles.workoutTextColumn}>
                    <Text style={styles.workoutDay}>{(sessao.diasSemana ?? []).join(' e ')}</Text>
                    <Text style={styles.workoutTitle}>{sessao.nome}</Text>
                    <Text style={styles.workoutMeta}>
                      {sessao.gruposMusculares} · {sessao.exercicios.length} exercícios
                    </Text>
                  </View>
                  {/* Reusa o ChevronRight girado: mesmo desenho, e a rotação já
                      comunica se o card está aberto. */}
                  <View style={{ transform: [{ rotate: aberta ? '270deg' : '90deg' }] }}>
                    <ChevronRight />
                  </View>
                </TouchableOpacity>

                {aberta ? (
                  <View style={styles.itemsColumn}>
                    {sessao.exercicios.map((exercicio, posicao) => (
                      <View key={`${exercicio.exercicioId}-${posicao}`} style={styles.itemRow}>
                        <Text style={styles.itemName}>{exercicio.nome}</Text>
                        <Text style={styles.itemMeta}>
                          {exercicio.series} × {exercicio.repeticoes} · {exercicio.descansoSegundos}s
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dieta</Text>

          <View style={styles.macrosCard}>
            <View style={styles.kcalRow}>
              <Text style={styles.kcalValue}>{metas.calorias}</Text>
              <Text style={styles.kcalLabel}>kcal/dia</Text>
            </View>
            <View style={styles.macrosRow}>
              <View style={styles.macroColumn}>
                <Text style={styles.macroLabel}>Proteína</Text>
                <Text style={styles.macroValue}>{metas.proteinaG}g</Text>
              </View>
              <View style={styles.macroColumn}>
                <Text style={styles.macroLabel}>Carboidrato</Text>
                <Text style={styles.macroValue}>{metas.carboidratoG}g</Text>
              </View>
              <View style={styles.macroColumn}>
                <Text style={styles.macroLabel}>Gordura</Text>
                <Text style={styles.macroValue}>{metas.gorduraG}g</Text>
              </View>
            </View>

            {/* Linha própria, e não uma quarta coluna: água não é macro, e
                quatro colunas apertariam os rótulos numa tela de 420px. */}
            <View style={styles.aguaRow}>
              <Text style={styles.macroLabel}>Água</Text>
              <Text style={styles.macroValue}>
                {/* Litros com uma casa: é a unidade em que se pensa a meta do
                    dia. A Home fica em ml, porque lá sobe de 250 em 250. */}
                {(metas.aguaMl / 1000).toFixed(1).replace('.', ',')} L por dia
              </Text>
            </View>
          </View>

          {refeicoes.map((refeicao) => (
            <View key={refeicao.nome} style={styles.mealCard}>
              <View style={styles.mealHeader}>
                <Text style={styles.mealName}>{refeicao.nome}</Text>
                <Text style={styles.mealMeta}>
                  {refeicao.horario} · {refeicao.kcal} kcal
                </Text>
              </View>
              <View style={styles.itemsColumn}>
                {refeicao.itens.map((item, posicao) => (
                  <View key={`${item.alimentoId}-${posicao}`} style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.nome}</Text>
                    <Text style={styles.itemMeta}>
                      {item.gramas} g · {item.kcal} kcal
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {MOSTRAR_CONFERENCIA && conferencia ? <Conferencia dados={conferencia} /> : null}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={salvando ? 'Salvando...' : 'Ir para o app'}
          onPress={irParaApp}
          disabled={salvando}
        />
      </View>
    </Screen>
  );
}

/**
 * A conferência dos planos (RF22): o quanto o plano gerado se afastou dos
 * números do motor determinístico.
 *
 * O desvio é MEDIDO no servidor, recalculando calorias e macros pela tabela
 * nutricional e somando as séries por grupo muscular — nada aqui refaz a conta.
 *
 * Só aparece em desenvolvimento, via MOSTRAR_CONFERENCIA: serve para inspecionar
 * os planos gerados, não é informação para o usuário final.
 */
function Conferencia({ dados }) {
  const ok = dados.dentroDoLimite;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Conferência</Text>
      <View style={styles.checkCard}>
        <Text style={[styles.checkStatus, !ok && styles.checkStatusAlerta]}>
          {ok
            ? `Dentro da tolerância de ${dados.toleranciaPercentual}%`
            : `Fora da tolerância de ${dados.toleranciaPercentual}%`}
        </Text>
        <Text style={styles.checkExplicacao}>
          Os valores abaixo foram recalculados a partir da tabela nutricional e
          comparados às metas do motor de cálculo.
        </Text>

        {dados.macros.map((macro) => (
          <View key={macro.nome} style={styles.checkRow}>
            <Text style={styles.checkLabel}>{macro.nome}</Text>
            <Text style={styles.checkValor}>
              {macro.obtido} de {macro.meta} {macro.unidade}
              {'  '}
              <Text
                style={
                  Math.abs(macro.desvioPercentual) <= dados.toleranciaPercentual
                    ? styles.checkDesvio
                    : styles.checkDesvioAlerta
                }
              >
                ({macro.desvioPercentual > 0 ? '+' : ''}
                {macro.desvioPercentual}%)
              </Text>
            </Text>
          </View>
        ))}

        <View style={styles.checkRow}>
          <Text style={styles.checkLabel}>Volume de treino</Text>
          <Text style={styles.checkValor}>
            {dados.volume.dentroDoLimite
              ? 'dentro do previsto'
              : `fora em ${dados.volume.sessoesForaDoOrcamento.join(', ')}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 28,
    paddingHorizontal: 24,
    paddingBottom: 8,
    alignItems: 'center',
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.heading700,
    fontSize: 20,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 6,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 16,
  },
  section: {
    gap: 8,
  },
  checkCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 10,
  },
  checkStatus: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.primary,
  },
  checkStatusAlerta: {
    color: colors.error,
  },
  checkExplicacao: {
    fontFamily: fonts.body400,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  checkLabel: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  checkValor: {
    fontFamily: fonts.body500,
    fontSize: 13,
    color: colors.textPrimary,
  },
  checkDesvio: {
    color: colors.textSecondary,
  },
  checkDesvioAlerta: {
    color: colors.error,
  },
  sectionTitle: {
    fontFamily: fonts.heading600,
    fontSize: 14,
    color: colors.textPrimary,
  },
  workoutCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  workoutTextColumn: {
    flex: 1,
    gap: 2,
  },
  workoutDay: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
  workoutTitle: {
    fontFamily: fonts.heading600,
    fontSize: 14,
    color: colors.textPrimary,
  },
  workoutMeta: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
  macrosCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },
  kcalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  kcalValue: {
    fontFamily: fonts.heading700,
    fontSize: 20,
    color: colors.textPrimary,
  },
  kcalLabel: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  macrosRow: {
    flexDirection: 'row',
    gap: 16,
  },
  macroColumn: {
    flex: 1,
    gap: 2,
  },
  macroLabel: {
    fontFamily: fonts.body400,
    fontSize: 11,
    color: colors.textSecondary,
  },
  macroValue: {
    fontFamily: fonts.heading600,
    fontSize: 13,
    color: colors.textPrimary,
  },
  aguaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  mealCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  mealName: {
    fontFamily: fonts.heading600,
    fontSize: 14,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  mealMeta: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  itemsColumn: {
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemName: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  itemMeta: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
});
