import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import ProgressBar from '../components/ProgressBar';
import AvisoConquista from '../components/AvisoConquista';
import { useApp } from '../contexts/AppContext';
import { colors, fonts } from '../constants/theme';

/**
 * Elogios sorteados a cada refeição marcada. São vários porque o mesmo texto
 * repetido deixa de ser incentivo e vira ruído.
 */
const ELOGIOS = ['Boa!', 'Isso aí!', 'Mandou bem!', 'Continue assim!', 'Mais uma!'];

function sortearElogio() {
  return ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)];
}

/**
 * Como dizer ao usuário quando a dieta nova começa.
 *
 * O servidor manda a data ("AAAA-MM-DD"), e não a palavra: ele é quem recorta o
 * dia no fuso, e mandar "amanhã" pronto quebraria se a tela ficasse aberta
 * pela virada da meia-noite. Aqui "amanhã" só é dito quando ainda é verdade —
 * fora disso vale a data, que nunca envelhece.
 */
function descreverVigencia(vigenteDe) {
  const amanha = new Date();
  amanha.setDate(amanha.getDate() + 1);

  const iso = (data) =>
    `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(
      data.getDate(),
    ).padStart(2, '0')}`;

  if (vigenteDe === iso(amanha)) return 'amanhã';

  const [, mes, dia] = vigenteDe.split('-');
  return `em ${dia}/${mes}`;
}

/** Ícone de calendário — acompanha o aviso da dieta que ainda vai entrar. */
function IconeAgenda({ cor }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 3v4M16 3v4M4 10h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"
        stroke={cor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Ícone de prato — o estado normal do aviso desta tela. */
function IconePrato({ cor }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 3v7a2 2 0 0 0 4 0V3M9 10v11M17 3c-1.5 1.5-2 3.5-2 5.5 0 1.5.5 2.5 2 2.5v10"
        stroke={cor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function DietaScreen() {
  const { plano, refeicoes, dieta, usuarioId, toggleRefeicao, carregarDieta } = useApp();

  // Parabéns transitório: o próprio AvisoConquista se encarrega de expirar.
  const [aviso, setAviso] = useState(null);

  // Recarrega ao voltar para a tela: cobre a virada da meia-noite com o app
  // aberto (o dia é recortado no servidor) e a marcação feita noutro aparelho.
  useFocusEffect(
    useCallback(() => {
      if (usuarioId) carregarDieta();
    }, [usuarioId, carregarDieta]),
  );

  const marcar = useCallback(
    async (refeicaoId) => {
      const resultado = await toggleRefeicao(refeicaoId);
      // null = a gravação falhou e o Alert já avisou. Parabenizar aqui seria
      // elogiar por uma refeição que o servidor não guardou.
      if (!resultado) return;

      // Desmarcar não é conquista, e o elogio anterior deixa de valer.
      if (!resultado.feita) {
        setAviso(null);
        return;
      }

      setAviso({
        id: Date.now(),
        tipo: resultado.completouDia ? 'meta' : 'registro',
        titulo: resultado.completouDia
          ? 'Dieta do dia completa!'
          : `${sortearElogio()} ${resultado.nome} registrado`,
        detalhe: resultado.completouDia
          ? 'Todas as refeições do plano foram cumpridas hoje.'
          : resultado.restantes > 0
            ? `Faltam ${resultado.restantes} ${
                resultado.restantes === 1 ? 'refeição' : 'refeições'
              } hoje.`
            : 'Todas as refeições de hoje estão marcadas.',
      });
    },
    [toggleRefeicao],
  );

  if (!plano) return null;

  // A meta cai para a do plano enquanto os registros não chegam, para o
  // cabeçalho já nascer com o denominador certo.
  const meta = dieta?.metas.kcal ?? plano.dieta.metas.calorias;
  const feitas = new Set(dieta?.registros.map((r) => r.refeicaoId) ?? []);
  const dietaCompleta = !!dieta && dieta.totalRefeicoes > 0 && feitas.size >= dieta.totalRefeicoes;
  const pct = dieta ? (dieta.consumido.kcal / meta) * 100 : 0;

  return (
    <Screen style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrow}>Dieta de hoje</Text>
          {dietaCompleta ? (
            // Estado, não momento: o selo fica enquanto o dia estiver completo,
            // inclusive depois de fechar e reabrir o app. Quem comemora a
            // travessia é o aviso, que aparece uma vez só.
            <View
              style={styles.selo}
              accessibilityLabel="Dieta do dia concluída"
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
        <Text style={styles.title}>
          {/* Traço, e não 0, enquanto não carregou: um zero pareceria consumo
              real e faria a barra mentir por um instante. */}
          {dieta ? dieta.consumido.kcal : '—'} / {meta} kcal
        </Text>
        <ProgressBar progress={pct} />
        {dieta ? (
          <Text style={styles.macros}>
            P {dieta.consumido.proteinaG}/{dieta.metas.proteinaG}g · C{' '}
            {dieta.consumido.carboidratoG}/{dieta.metas.carboidratoG}g · G{' '}
            {dieta.consumido.gorduraG}/{dieta.metas.gorduraG}g
          </Text>
        ) : null}
        {/* O plano novo foi gravado, mas só vale a partir da virada do dia: sem
            este aviso a tela mostra o cardápio antigo depois de o usuário ter
            pedido outro, e parece que a geração falhou. */}
        {plano.planoAgendado ? (
          <View style={styles.avisoPlanoNovo}>
            <IconeAgenda cor={colors.primary} />
            <Text style={styles.avisoPlanoNovoTexto}>
              Você mudou seu plano. Sua nova dieta entra em vigor{' '}
              {descreverVigencia(plano.planoAgendado.vigenteDe)} — hoje valem as
              refeições de sempre, para não bagunçar o que você já registrou.
            </Text>
          </View>
        ) : null}
        {aviso ? (
          <AvisoConquista
            key={aviso.id}
            aviso={aviso}
            icone={<IconePrato cor={colors.primary} />}
            onFim={() => setAviso(null)}
          />
        ) : null}
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {refeicoes.map((meal) => {
          const feita = feitas.has(meal.id);
          return (
          <View key={meal.id} style={[styles.card, feita && styles.cardDone]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.textColumn}>
                <Text style={styles.name}>{meal.nome}</Text>
                <Text style={styles.meta}>
                  {meal.horario} · {meal.kcal} kcal
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.mealButton, feita && styles.mealButtonDone]}
                onPress={() => marcar(meal.id)}
              >
                <Text style={[styles.mealButtonText, feita && styles.mealButtonTextDone]}>
                  {feita ? 'Feito ✓' : 'Marcar feito'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.itemsColumn}>
              {meal.itens.map((item) => (
                <Text key={item.alimentoId} style={styles.itemText}>
                  · {item.nome} ({item.gramas}g)
                </Text>
              ))}
            </View>
          </View>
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
    gap: 8,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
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
  macros: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
  // Mesmo banner persistente do SignupScreen. O AvisoConquista logo abaixo não
  // serviria: ele expira sozinho, e este é um estado do dia, não um momento.
  avisoPlanoNovo: {
    flexDirection: 'row',
    // flex-start, e não center: o texto ocupa três linhas, e um ícone centrado
    // verticalmente flutuaria no meio do parágrafo.
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  avisoPlanoNovoTexto: {
    flex: 1,
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  title: {
    fontFamily: fonts.heading700,
    fontSize: 22,
    color: colors.textPrimary,
    marginBottom: 4,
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
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  cardDone: {
    opacity: 0.7,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textColumn: {
    gap: 2,
  },
  name: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
  mealButton: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 100,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mealButtonDone: {
    backgroundColor: 'rgba(200,241,53,0.15)',
  },
  mealButtonText: {
    fontFamily: fonts.body600,
    fontSize: 12,
    color: colors.onPrimary,
  },
  mealButtonTextDone: {
    color: colors.primary,
  },
  itemsColumn: {
    gap: 3,
    marginTop: 10,
  },
  itemText: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
});
