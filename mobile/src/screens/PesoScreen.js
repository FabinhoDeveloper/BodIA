import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import SummaryRow from '../components/SummaryRow';
import { useApp } from '../contexts/AppContext';
import { buscarPeso, registrarPeso } from '../services/pesoService';
import { colors, fonts } from '../constants/theme';

/**
 * Registro de peso corporal (RF33) e as metas que ele recalcula (RF34).
 *
 * O recálculo é do servidor: registrar já devolve TMB, GET, calorias, macros e
 * água novos, e esta tela só os exibe. Fazer a conta aqui contrariaria a regra
 * central do projeto — todo número sai do motor determinístico.
 */
export default function PesoScreen({ navigation }) {
  const { plano, carregarPlano } = useApp();
  const [peso, setPeso] = useState('');
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setDados(await buscarPeso());
    } catch {
      setDados(null);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const valor = Number(peso.replace(',', '.'));
  const podeSalvar = Number.isFinite(valor) && valor >= 25 && valor <= 400;

  const salvar = async () => {
    if (!podeSalvar || salvando) return;

    setSalvando(true);
    try {
      const atualizado = await registrarPeso(valor);
      setDados(atualizado);
      setPeso('');

      // O plano carrega as metas novas: sem isto a Home continuaria mostrando a
      // meta calórica antiga até o app ser reaberto.
      await carregarPlano();

      if (atualizado.planoDesatualizado) {
        Alert.alert(
          'Metas atualizadas',
          // Com um plano já agendado, o servidor grava as metas novas NELE, e
          // não na ficha de hoje: mudar a meta de hoje mudaria o denominador
          // contra o qual o usuário já comeu. Dizer "foram recalculadas" sem
          // essa ressalva faria a tela da dieta parecer desatualizada.
          plano?.planoAgendado
            ? 'Suas metas foram recalculadas e passam a valer junto com seu plano novo, amanhã. Hoje continuam valendo as metas de sempre.'
            : 'Suas metas foram recalculadas. As refeições do plano ainda foram montadas para a meta anterior — gere um plano novo quando quiser ajustá-las.',
        );
      }
    } catch (erro) {
      Alert.alert(
        'Não foi possível registrar',
        erro.response?.data?.message ?? 'Verifique sua conexão e tente de novo.',
      );
    } finally {
      setSalvando(false);
    }
  };

  const historico = dados?.historico ?? [];
  const metas = dados?.metas;

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Peso corporal" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={20}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Registrar peso de hoje</Text>
          <TextField
            label="Peso"
            value={peso}
            onChangeText={setPeso}
            placeholder="Ex.: 78,5"
            keyboardType="decimal-pad"
            suffix="kg"
            helperText="Pesar-se sempre no mesmo horário torna a comparação mais justa."
          />
          <PrimaryButton
            title={salvando ? 'Salvando…' : 'Registrar'}
            disabled={!podeSalvar || salvando}
            onPress={salvar}
          />
        </View>

        {carregando ? <ActivityIndicator color={colors.primary} /> : null}

        {metas ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Metas recalculadas</Text>
            <SummaryRow label="Metabolismo basal" value={`${metas.tmb} kcal`} />
            <SummaryRow label="Gasto energético total" value={`${metas.tdee} kcal`} />
            <SummaryRow label="Meta calórica" value={`${metas.caloriasAlvo} kcal`} />
            <SummaryRow label="Proteína" value={`${metas.proteinaG} g`} />
            <SummaryRow label="Carboidrato" value={`${metas.carboidratoG} g`} />
            <SummaryRow label="Gordura" value={`${metas.gorduraG} g`} />
            <SummaryRow label="Água" value={`${metas.metaAguaMl} ml`} />
          </View>
        ) : null}

        {historico.length ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Histórico</Text>
            {historico.map((registro, indice) => (
              <SummaryRow
                key={registro.id}
                label={formatarData(registro.registradoEm)}
                // O mais recente é o peso atual — não há campo separado para ele
                // justamente para não existirem duas cópias.
                value={`${registro.pesoKg} kg${indice === 0 ? ' · atual' : ''}`}
              />
            ))}
          </View>
        ) : null}
      </KeyboardAwareScrollView>
    </Screen>
  );
}

function formatarData(iso) {
  const data = new Date(iso);
  return `${String(data.getDate()).padStart(2, '0')}/${String(
    data.getMonth() + 1,
  ).padStart(2, '0')}/${data.getFullYear()}`;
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
    gap: 18,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  cardTitle: {
    fontFamily: fonts.heading600,
    fontSize: 16,
    color: colors.textPrimary,
  },
});
