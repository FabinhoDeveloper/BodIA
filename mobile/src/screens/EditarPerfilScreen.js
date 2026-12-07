import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import TextField from '../components/TextField';
import SelectableCard from '../components/SelectableCard';
import Chip from '../components/Chip';
import Stepper from '../components/Stepper';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../contexts/AppContext';
import {
  ACTIVITY_LEVELS,
  DIET_CHIPS,
  EXPERIENCE_LEVELS,
  GOAL_OPTIONS,
  PHYS_CHIPS,
} from '../constants/perfil';
import { atualizarPerfil, buscarPerfil } from '../services/perfilService';
import { colors, fonts } from '../constants/theme';

/**
 * Edição de perfil (RF10 / UC06).
 *
 * Reusa os mesmos componentes e as mesmas listas do onboarding — nenhum
 * componente novo, e as opções vêm de `constants/perfil` justamente para que as
 * duas telas nunca mostrem textos diferentes para a mesma escolha.
 *
 * Envia SÓ o que mudou, comparando com o perfil carregado. Além de ser o que a
 * rota PATCH espera, é o que permite ao servidor saber se precisa recalcular:
 * reenviar o perfil inteiro faria todo salvamento parecer uma mudança de
 * objetivo.
 *
 * O PESO não está aqui: tem tela própria, porque é um evento com histórico.
 */
export default function EditarPerfilScreen({ navigation }) {
  const { plano, carregarPlano } = useApp();
  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erroAltura, setErroAltura] = useState(false);

  useEffect(() => {
    let ativo = true;

    buscarPerfil()
      .then((perfil) => {
        if (!ativo) return;
        setOriginal(perfil);
        setForm({ ...perfil, alturaCm: String(perfil.alturaCm) });
      })
      .catch(() => {
        if (!ativo) return;
        Alert.alert('Não foi possível carregar seu perfil', 'Verifique sua conexão.');
        navigation.goBack();
      });

    return () => {
      ativo = false;
    };
  }, [navigation]);

  const mudar = useCallback((campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }, []);

  const alternarChip = useCallback((campo, valor) => {
    setForm((atual) => ({
      ...atual,
      [campo]: atual[campo].includes(valor)
        ? atual[campo].filter((item) => item !== valor)
        : [...atual[campo], valor],
    }));
  }, []);

  const salvar = async () => {
    if (salvando || !form || !original) return;

    const altura = Number(String(form.alturaCm).replace(',', '.'));
    if (!Number.isFinite(altura) || altura < 100 || altura > 250) {
      setErroAltura(true);
      return;
    }

    const alteracoes = diferencas(original, { ...form, alturaCm: altura });

    if (Object.keys(alteracoes).length === 0) {
      navigation.goBack();
      return;
    }

    setSalvando(true);
    try {
      const resposta = await atualizarPerfil(alteracoes);

      // O plano carrega as metas novas: sem isto a Home seguiria mostrando a
      // meta calórica de antes até o app ser reaberto.
      if (resposta.recalculado) await carregarPlano();

      Alert.alert(
        'Perfil atualizado',
        // Ver o comentário equivalente na PesoScreen: havendo plano agendado, o
        // servidor grava as metas novas nele, e não na ficha que vale hoje.
        resposta.recalculado
          ? plano?.planoAgendado
            ? 'Suas metas foram recalculadas e passam a valer junto com seu plano novo, amanhã. Hoje continuam valendo as metas de sempre.'
            : 'Suas metas foram recalculadas. As refeições do plano ainda foram montadas para as metas anteriores — gere um plano novo quando quiser ajustá-las.'
          : 'Suas alterações foram salvas.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (erro) {
      Alert.alert(
        'Não foi possível salvar',
        erro.response?.data?.message ?? 'Verifique sua conexão e tente de novo.',
      );
    } finally {
      setSalvando(false);
    }
  };

  if (!form) {
    return (
      <Screen style={styles.container}>
        <HeaderNav title="Editar perfil" onBack={() => navigation.goBack()} />
        <View style={styles.carregando}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Editar perfil" onBack={() => navigation.goBack()} />
      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={20}
      >
        <Secao titulo="Dados pessoais">
          <TextField label="Nome" value={form.nome} onChangeText={(v) => mudar('nome', v)} />
          <TextField
            label="Sobrenome"
            value={form.sobrenome}
            onChangeText={(v) => mudar('sobrenome', v)}
          />
        </Secao>

        <Secao titulo="Medidas">
          <TextField
            label="Altura"
            value={form.alturaCm}
            onChangeText={(v) => {
              mudar('alturaCm', v);
              setErroAltura(false);
            }}
            keyboardType="number-pad"
            suffix="cm"
            error={erroAltura}
            errorText="Informe uma altura entre 100 e 250 cm"
          />
          <Text style={styles.nota}>
            O peso é registrado na tela “Peso e metas”, onde fica o histórico.
          </Text>
        </Secao>

        <Secao titulo="Objetivo">
          {GOAL_OPTIONS.map((opcao) => (
            <SelectableCard
              key={opcao.id}
              title={opcao.title}
              description={opcao.desc}
              selected={form.objetivo === opcao.id}
              onPress={() => mudar('objetivo', opcao.id)}
            />
          ))}
        </Secao>

        <Secao titulo="Rotina de atividade">
          {ACTIVITY_LEVELS.map((opcao) => (
            <SelectableCard
              key={opcao.id}
              title={opcao.title}
              description={opcao.desc}
              selected={form.nivelAtividade === opcao.id}
              onPress={() => mudar('nivelAtividade', opcao.id)}
            />
          ))}
        </Secao>

        <Secao titulo="Nível de experiência">
          {EXPERIENCE_LEVELS.map((opcao) => (
            <SelectableCard
              key={opcao.id}
              title={opcao.title}
              description={opcao.desc}
              selected={form.nivelExperiencia === opcao.id}
              onPress={() => mudar('nivelExperiencia', opcao.id)}
            />
          ))}
        </Secao>

        <Secao titulo="Treino e refeições">
          <Text style={styles.rotulo}>Dias de treino por semana</Text>
          {/* As faixas são as mesmas que o EngineService exige: os splits só
              existem de 2 a 6 dias, e a tabela de distribuição só cobre de 3 a
              6 refeições. */}
          <Stepper
            value={form.diasPorSemana}
            minReached={form.diasPorSemana <= 2}
            maxReached={form.diasPorSemana >= 6}
            onDecrement={() => mudar('diasPorSemana', form.diasPorSemana - 1)}
            onIncrement={() => mudar('diasPorSemana', form.diasPorSemana + 1)}
          />
          <Text style={styles.rotulo}>Refeições por dia</Text>
          <Stepper
            value={form.numeroRefeicoes}
            minReached={form.numeroRefeicoes <= 3}
            maxReached={form.numeroRefeicoes >= 6}
            onDecrement={() => mudar('numeroRefeicoes', form.numeroRefeicoes - 1)}
            onIncrement={() => mudar('numeroRefeicoes', form.numeroRefeicoes + 1)}
          />
        </Secao>

        <Secao titulo="Restrições alimentares">
          <View style={styles.chips}>
            {DIET_CHIPS.map((rotulo) => (
              <Chip
                key={rotulo}
                label={rotulo}
                selected={form.restricoesAlimentares.includes(rotulo)}
                onPress={() => alternarChip('restricoesAlimentares', rotulo)}
              />
            ))}
          </View>
        </Secao>

        <Secao titulo="Restrições físicas">
          <View style={styles.chips}>
            {PHYS_CHIPS.map((rotulo) => (
              <Chip
                key={rotulo}
                label={rotulo}
                selected={form.restricoesFisicas.includes(rotulo)}
                onPress={() => alternarChip('restricoesFisicas', rotulo)}
              />
            ))}
          </View>
        </Secao>
      </KeyboardAwareScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title={salvando ? 'Salvando…' : 'Salvar alterações'}
          disabled={salvando}
          onPress={salvar}
        />
      </View>
    </Screen>
  );
}

function Secao({ titulo, children }) {
  return (
    <View style={styles.secao}>
      <Text style={styles.secaoTitulo}>{titulo}</Text>
      {children}
    </View>
  );
}

/**
 * Só os campos que mudaram, no vocabulário da API.
 *
 * `alturaCm` vira `altura` porque é assim que o backend chama o campo de
 * entrada — a coluna se chama `alturaCm`, o payload não.
 */
function diferencas(original, atual) {
  const alteracoes = {};

  for (const campo of [
    'nome',
    'sobrenome',
    'objetivo',
    'nivelAtividade',
    'nivelExperiencia',
    'diasPorSemana',
    'numeroRefeicoes',
  ]) {
    if (atual[campo] !== original[campo]) alteracoes[campo] = atual[campo];
  }

  if (atual.alturaCm !== original.alturaCm) alteracoes.altura = atual.alturaCm;

  for (const campo of ['restricoesAlimentares', 'restricoesFisicas']) {
    if (!mesmasRestricoes(original[campo], atual[campo])) alteracoes[campo] = atual[campo];
  }

  return alteracoes;
}

/** Ordem não importa: os chips são um conjunto, não uma lista ordenada. */
function mesmasRestricoes(a, b) {
  return a.length === b.length && a.every((item) => b.includes(item));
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
    padding: 24,
    paddingTop: 12,
    gap: 24,
  },
  carregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secao: {
    gap: 12,
  },
  secaoTitulo: {
    fontFamily: fonts.heading600,
    fontSize: 15,
    color: colors.textPrimary,
  },
  rotulo: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  nota: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  footer: {
    padding: 24,
  },
});
