import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import { colors, fonts } from '../constants/theme';

export default function TreinoDetalheScreen({ navigation, route }) {
  const { sessaoId } = route.params;
  const { registro, acharSessao, startWorkoutSession } = useApp();
  const sessao = acharSessao(sessaoId);
  // Abrir o treino é uma ida ao servidor: sem este estado o usuário tocaria
  // "Começar" de novo achando que não pegou.
  const [abrindo, setAbrindo] = useState(false);

  if (!sessao) return null;

  const sessaoDesta = registro.sessaoAtiva && registro.sessaoAtivaId === sessaoId;
  const temProgresso =
    sessaoDesta &&
    registro.sessaoAtiva.exercicios.some((exercicio) =>
      exercicio.setsData.some((set) => set.done),
    );

  const handleStart = async () => {
    if (abrindo) return;

    setAbrindo(true);
    try {
      // Só navega se o servidor abriu o treino: sem o registro do outro lado,
      // finalizar não teria onde gravar e o usuário perderia a sessão inteira.
      if (await startWorkoutSession(sessaoId)) {
        navigation.navigate('TreinoSessao', { sessaoId });
      }
    } finally {
      setAbrindo(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <HeaderNav title={sessao.nome} onBack={() => navigation.goBack()} />
      <Text style={styles.muscleGroup}>
        {sessao.gruposMusculares}
        {sessao.diasSemana?.length ? ` · ${sessao.diasSemana.join(' e ')}` : ''}
      </Text>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {sessao.exercicios.map((exercicio) => (
          <View key={exercicio.id} style={styles.card}>
            <Text style={styles.exerciseName}>{exercicio.nome}</Text>
            <Text style={styles.exerciseMeta}>
              {exercicio.series} séries × {exercicio.repeticoes} · descanso{' '}
              {exercicio.descansoSegundos}s
              {exercicio.ultimoPesoKg != null ? ` · última carga ${exercicio.ultimoPesoKg}kg` : ''}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title={
            abrindo ? 'Abrindo…' : temProgresso ? 'Continuar treino' : 'Iniciar treino'
          }
          disabled={abrindo}
          onPress={handleStart}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  muscleGroup: {
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 12,
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 4,
    gap: 10,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 2,
  },
  exerciseName: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.textPrimary,
  },
  exerciseMeta: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  footer: {
    padding: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
});
