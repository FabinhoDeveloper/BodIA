import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import ProgressBar from '../components/ProgressBar';
import { useApp, formatElapsed } from '../contexts/AppContext';
import { colors, fonts } from '../constants/theme';

export default function TreinoSessaoScreen({ navigation, route }) {
  const { sessaoId } = route.params;
  const {
    registro,
    acharSessao,
    tickSession,
    toggleSetDone,
    toggleExpandExercise,
    finishExerciseAll,
    updateSetField,
    addRestSeconds,
    skipRest,
    finishSession,
  } = useApp();

  const sessaoDoPlano = acharSessao(sessaoId);
  const session = registro.sessaoAtiva;
  // Finalizar grava no servidor: sem este estado o usuário tocaria "Finalizar"
  // duas vezes e mandaria as séries duas vezes.
  const [finalizando, setFinalizando] = useState(false);

  // Depende de tickSession ter identidade estável (useCallback no AppContext).
  // Sem isso o efeito derrubava e recriava o intervalo a cada tick, porque o
  // próprio tick re-renderizava a tela.
  useEffect(() => {
    const interval = setInterval(tickSession, 1000);
    return () => clearInterval(interval);
  }, [tickSession]);

  if (!session || !sessaoDoPlano) return null;

  const totalSetsAll = session.exercicios.reduce((sum, ex) => sum + ex.setsData.length, 0);
  const doneSetsAll = session.exercicios.reduce(
    (sum, ex) => sum + ex.setsData.filter((set) => set.done).length,
    0,
  );
  const progressPct = totalSetsAll ? (doneSetsAll / totalSetsAll) * 100 : 0;

  const handleFinish = async () => {
    if (finalizando) return;

    setFinalizando(true);
    try {
      // Só sai da tela se o servidor gravou. Um resumo mostrado sobre um treino
      // recusado sumiria do histórico na próxima abertura do app, e o usuário
      // teria perdido o que digitou sem nunca saber.
      if (await finishSession()) {
        navigation.replace('TreinoResumo');
      }
    } finally {
      setFinalizando(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.sessionTitle}>{sessaoDoPlano.nome}</Text>
          <Text style={styles.sessionTimer}>{formatElapsed(session.elapsedSec)}</Text>
        </View>
        <TouchableOpacity onPress={handleFinish} disabled={finalizando}>
          <Text style={styles.finishText}>{finalizando ? 'Salvando…' : 'Finalizar'}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.progressWrapper}>
        <ProgressBar progress={progressPct} />
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {session.exercicios.map((exercise) => {
          const plan = sessaoDoPlano.exercicios.find((e) => e.id === exercise.id);
          const doneCount = exercise.setsData.filter((set) => set.done).length;
          const allDone = doneCount === exercise.setsData.length;
          const isResting = session.rest?.active && session.rest?.exercicioId === exercise.id;

          return (
            <View key={exercise.id} style={styles.exerciseCard}>
              <TouchableOpacity
                style={styles.exerciseHeader}
                onPress={() => toggleExpandExercise(exercise.id)}
                activeOpacity={0.85}
              >
                <View style={styles.exerciseTextColumn}>
                  <Text style={[styles.exerciseName, allDone && styles.exerciseNameDone]}>
                    {plan.nome}
                  </Text>
                  <Text style={styles.exerciseMeta}>
                    {doneCount}/{exercise.setsData.length} séries · {plan.repeticoes}
                  </Text>
                </View>
                <View style={[styles.checkOuter, allDone && styles.checkOuterDone]}>
                  {allDone ? (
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

              {exercise.expanded ? (
                <View style={styles.exerciseBody}>
                  {exercise.setsData.map((set, index) => (
                    <View key={index} style={styles.setRow}>
                      <Text style={styles.setLabel}>Série {index + 1}</Text>
                      <TextInput
                        style={styles.setInput}
                        value={set.peso}
                        onChangeText={(text) => updateSetField(exercise.id, index, 'peso', text)}
                        placeholder="kg"
                        placeholderTextColor={colors.textSecondary}
                        keyboardType="number-pad"
                      />
                      <TextInput
                        style={styles.setInput}
                        value={set.reps}
                        onChangeText={(text) => updateSetField(exercise.id, index, 'reps', text)}
                        placeholder="reps"
                        placeholderTextColor={colors.textSecondary}
                        keyboardType="number-pad"
                      />
                      <TouchableOpacity
                        style={[styles.setCheck, set.done && styles.setCheckDone]}
                        onPress={() => toggleSetDone(exercise.id, index)}
                      >
                        {set.done ? (
                          <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                            <Path
                              d="M4 12l6 6L20 6"
                              stroke={colors.background}
                              strokeWidth={3}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </Svg>
                        ) : null}
                      </TouchableOpacity>
                    </View>
                  ))}

                  {isResting ? (
                    <View style={styles.restBanner}>
                      <View>
                        <Text style={styles.restLabel}>Descanso</Text>
                        <Text style={styles.restValue}>{formatElapsed(session.rest.remaining)}</Text>
                      </View>
                      <View style={styles.restActions}>
                        <TouchableOpacity style={styles.restButton} onPress={() => addRestSeconds(15)}>
                          <Text style={styles.restButtonText}>+15s</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.restButton} onPress={skipRest}>
                          <Text style={styles.restButtonText}>Pular</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : null}

                  <TouchableOpacity onPress={() => finishExerciseAll(exercise.id)}>
                    <Text style={styles.finishExerciseText}>Finalizar exercício</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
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
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
  },
  topBarCenter: {
    alignItems: 'center',
  },
  sessionTitle: {
    fontFamily: fonts.heading600,
    fontSize: 14,
    color: colors.textPrimary,
  },
  sessionTimer: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
  finishText: {
    fontFamily: fonts.heading600,
    fontSize: 14,
    color: colors.primary,
  },
  progressWrapper: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 0,
    gap: 10,
  },
  exerciseCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  exerciseHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseTextColumn: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.textPrimary,
  },
  exerciseNameDone: {
    textDecorationLine: 'line-through',
  },
  exerciseMeta: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  checkOuter: {
    width: 22,
    height: 22,
    borderRadius: 7,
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
  exerciseBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  setLabel: {
    width: 52,
    flexShrink: 0,
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  setInput: {
    flex: 1,
    minWidth: 0,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    fontFamily: fonts.body400,
    fontSize: 14,
    textAlign: 'center',
  },
  setCheck: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  setCheckDone: {
    backgroundColor: colors.primary,
  },
  restBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  restLabel: {
    fontFamily: fonts.body400,
    fontSize: 11,
    color: colors.background,
    opacity: 0.7,
  },
  restValue: {
    fontFamily: fonts.heading700,
    fontSize: 18,
    color: colors.background,
  },
  restActions: {
    flexDirection: 'row',
    gap: 8,
  },
  restButton: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(11,11,13,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  restButtonText: {
    fontFamily: fonts.body600,
    fontSize: 12,
    color: colors.background,
  },
  finishExerciseText: {
    alignSelf: 'flex-start',
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.secondary,
    paddingTop: 6,
  },
});
