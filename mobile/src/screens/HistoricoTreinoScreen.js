import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import PrimaryButton from '../components/PrimaryButton';
import { formatElapsed } from '../contexts/AppContext';
import { buscarHistorico } from '../services/treinoService';
import { colors, fonts } from '../constants/theme';

/** Quantas semanas o botão "Ver mais" acrescenta a cada toque. */
const SEMANAS_POR_PAGINA = 4;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/**
 * Histórico de treinos realizados (RF27).
 *
 * Busca direto pelo serviço, sem passar pelo AppContext: ao contrário da semana
 * corrente, que várias telas consultam para marcar os cards, isto é consumido
 * por uma tela só e cresce sem limite — pôr no context o carregaria em toda
 * sessão do app para nada.
 *
 * Quem soma duração, séries e volume é o servidor: as séries de um treino de um
 * mês atrás não estão em mãos aqui para refazer a conta.
 */
export default function HistoricoTreinoScreen({ navigation }) {
  const [semanas, setSemanas] = useState(SEMANAS_POR_PAGINA);
  const [treinos, setTreinos] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const carregar = useCallback(async (quantasSemanas) => {
    setCarregando(true);
    setErro(false);
    try {
      const hoje = new Date();
      const inicio = new Date(hoje.getTime() - quantasSemanas * 7 * MS_POR_DIA);
      const { treinos: encontrados } = await buscarHistorico(
        formatarDia(inicio),
        formatarDia(hoje),
      );

      // Mais recente primeiro: o servidor devolve em ordem cronológica, que é a
      // certa para somar e a errada para ler.
      setTreinos([...encontrados].reverse());
    } catch {
      // null distingue "falhou" de "não há treinos": um "nenhum treino ainda"
      // depois de uma queda de rede seria mentira.
      setTreinos(null);
      setErro(true);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar(semanas);
  }, [carregar, semanas]);

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Histórico de treinos" onBack={() => navigation.goBack()} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.periodo}>
          {semanas === 1 ? 'Última semana' : `Últimas ${semanas} semanas`}
        </Text>

        {carregando && !treinos ? <ActivityIndicator color={colors.primary} /> : null}

        {erro ? (
          <Text style={styles.aviso}>
            Não foi possível carregar o histórico. Verifique sua conexão.
          </Text>
        ) : null}

        {treinos?.length === 0 ? (
          <Text style={styles.aviso}>
            Nenhum treino registrado neste período. Finalize um treino para ele
            aparecer aqui.
          </Text>
        ) : null}

        {(treinos ?? []).map((treino) => (
          <View key={treino.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{treino.sessaoNome}</Text>
              <Text style={styles.cardData}>{formatarData(treino.concluidoEm)}</Text>
            </View>
            <View style={styles.statsRow}>
              <Estatistica valor={formatElapsed(treino.duracaoSegundos)} rotulo="duração" />
              <View style={styles.statDivider} />
              <Estatistica valor={treino.totalSeries} rotulo="séries" />
              <View style={styles.statDivider} />
              <Estatistica valor={`${Math.round(treino.volumeKg)}`} rotulo="kg volume" />
            </View>
          </View>
        ))}

        {treinos?.length ? (
          <PrimaryButton
            title={carregando ? 'Carregando…' : 'Ver mais semanas'}
            variant="outline"
            disabled={carregando}
            onPress={() => setSemanas((atual) => atual + SEMANAS_POR_PAGINA)}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Estatistica({ valor, rotulo }) {
  return (
    <View style={styles.statColumn}>
      <Text style={styles.statValue}>{valor}</Text>
      <Text style={styles.statLabel}>{rotulo}</Text>
    </View>
  );
}

/** "AAAA-MM-DD" no relógio do aparelho — é o formato que a rota espera. */
function formatarDia(data) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(
    data.getDate(),
  ).padStart(2, '0')}`;
}

function formatarData(iso) {
  const data = new Date(iso);
  return `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}`;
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
    paddingTop: 12,
    gap: 12,
    paddingBottom: 40,
  },
  periodo: {
    fontFamily: fonts.body500,
    fontSize: 13,
    color: colors.textSecondary,
  },
  aviso: {
    fontFamily: fonts.body400,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    paddingVertical: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: fonts.heading600,
    fontSize: 16,
    color: colors.textPrimary,
  },
  cardData: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statColumn: {
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  statValue: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: fonts.body400,
    fontSize: 11,
    color: colors.textSecondary,
  },
});
