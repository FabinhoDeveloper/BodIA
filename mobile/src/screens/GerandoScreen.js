import { useEffect, useRef, useState } from 'react';
import { View, Text, Alert, Animated, Easing, BackHandler, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import Screen from '../components/Screen';
import { useApp } from '../contexts/AppContext';
import { enviarCadastro } from '../services/onboardingService';
import { regenerarPlano } from '../services/usuarioService';
import { colors, fonts } from '../constants/theme';

// A ordem acompanha o que o servidor de fato faz, e a lista cicla enquanto a
// resposta não chega. As duas últimas entraram com o retry: quando os
// validadores reprovam o plano, o servidor pede outro cardápio ao modelo, e a
// espera pode passar de trinta segundos — sem elas a tela repetiria
// "Finalizando os últimos detalhes" enquanto ainda havia trabalho pesado.
const MENSAGENS = [
  'Aguarde, nosso agente está gerando seu plano',
  'Calculando sua taxa metabólica basal',
  'Definindo sua meta calórica diária',
  'Ajustando os macronutrientes ideais',
  'Separando os exercícios do seu treino',
  'Montando a divisão semanal',
  'Conferindo se o plano fecha suas metas',
  'Ajustando o cardápio para chegar mais perto',
  'Finalizando os últimos detalhes',
];

const INTERVALO_MENSAGEM_MS = 2800;
const DURACAO_GIRO_MS = 1400;

// Enquanto SIMULAR_IA estiver ligado no backend, a resposta volta quase
// instantânea — sem esse piso, a tela de espera nem chega a aparecer. É
// temporário: sai quando a geração real da IA voltar a ser usada.
const DURACAO_MINIMA_MS = 8000;

const aguardar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

/**
 * Tela de espera da geração. Serve aos DOIS caminhos que chamam a IA:
 *
 * - cadastro (`payload` presente): gera sem gravar, e a tela seguinte é a de
 *   revisão, onde o usuário aprova;
 * - regeneração (`regenerar`, RF20): o usuário já tem plano, então o novo é
 *   gravado direto e a tela seguinte é o app.
 *
 * A animação, as mensagens e o bloqueio do botão voltar são iguais nos dois — a
 * espera é a mesma chamada ao modelo, de até três minutos.
 */
export default function GerandoScreen({ navigation, route }) {
  const { payload, destino, regenerar } = route.params;
  const { setPlano } = useApp();

  const [passo, setPasso] = useState(0);
  const giro = useRef(new Animated.Value(0)).current;

  // As mensagens são cíclicas: voltam ao início e seguem rodando até a IA
  // responder, porque a geração não tem duração previsível (~2 min).
  useEffect(() => {
    const timer = setInterval(
      () => setPasso((atual) => (atual + 1) % MENSAGENS.length),
      INTERVALO_MENSAGEM_MS,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const animacao = Animated.loop(
      Animated.timing(giro, {
        toValue: 1,
        duration: DURACAO_GIRO_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animacao.start();
    return () => animacao.stop();
  }, [giro]);

  // Voltar no meio da geração deixaria a requisição órfã e a tela num estado
  // inconsistente — a saída é pelo fim da chamada, com sucesso ou com erro.
  useEffect(() => {
    const inscricao = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => inscricao.remove();
  }, []);

  useEffect(() => {
    let ativo = true;

    async function gerar() {
      try {
        if (regenerar) {
          const [{ plano, conferencia }] = await Promise.all([
            regenerarPlano(),
            aguardar(DURACAO_MINIMA_MS),
          ]);
          if (!ativo) return;

          // O plano já vem no formato da CONSULTA, com os ids das telas — não
          // precisa de um GET depois.
          setPlano(plano);
          navigation.reset({ index: 0, routes: [{ name: 'MainApp' }] });

          // Quando a vigência foi adiada, a resposta é o plano de HOJE: o
          // cardápio na tela é o mesmo de antes, e sem uma palavra o usuário
          // acha que a geração falhou. O banner da DietaScreen fica de lembrete
          // permanente; este Alert é a resposta imediata ao botão que ele
          // acabou de apertar.
          //
          // O desvio dos validadores tem precedência (RF22): se o plano não
          // fechou as metas, é isso que o usuário precisa saber antes de
          // qualquer coisa. Só o onboarding mostrava esse número até aqui.
          if (conferencia && !conferencia.dentroDoLimite) {
            Alert.alert(
              'Plano gerado, com uma ressalva',
              'Não foi possível fechar todas as suas metas com porções realistas — algumas ficaram fora da margem. Vale conferir com um nutricionista antes de seguir este cardápio.',
            );
          } else if (plano.planoAgendado) {
            Alert.alert(
              'Plano gerado',
              'Ele entra em vigor amanhã. Hoje sua dieta continua a mesma, para não bagunçar as refeições que você já registrou.',
            );
          }
          return;
        }

        const [resposta] = await Promise.all([enviarCadastro(payload), aguardar(DURACAO_MINIMA_MS)]);
        if (!ativo) return;

        // Plano e payload seguem por parâmetro de navegação, não pelo contexto.
        // O contexto guarda apenas o plano no formato da CONSULTA (GET /plano),
        // que é o que as telas principais leem; misturar os dois formatos no
        // mesmo estado quebrava a tela de revisão ao recarregar após o cadastro.
        navigation.replace(destino.rota, {
          ...destino.params,
          payload,
          planoGerado: resposta.plano,
          // RF22: o desvio medido pelos validadores viaja junto do plano, para
          // a tela de revisão poder mostrá-lo. Medir sem mostrar deixaria a
          // conferência só no log do servidor.
          conferencia: resposta.conferencia,
        });
      } catch (error) {
        if (!ativo) return;

        // Volta de onde veio — o Resumo, no cadastro; o Perfil, na regeneração
        // —, onde o usuário pode tentar de novo pelo mesmo botão. O plano
        // anterior continua ativo: a troca das fichas é atômica no servidor.
        navigation.goBack();
        Alert.alert(
          'Erro ao gerar seu plano',
          `Não foi possível falar com o servidor.\n\n${error.message}`,
        );
      }
    }

    gerar();
    return () => {
      ativo = false;
    };
  }, [payload, destino, regenerar, navigation, setPlano]);

  const rotacao = giro.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '270deg'],
  });

  return (
    <Screen style={styles.container}>
      <View style={styles.content}>
        <View style={styles.spinnerWrapper}>
          <AnimatedSvg
            width={96}
            height={96}
            viewBox="0 0 96 96"
            style={{ transform: [{ rotate: rotacao }] }}
          >
            <Circle cx={48} cy={48} r={42} fill="none" stroke={colors.surface} strokeWidth={7} />
            <Circle
              cx={48}
              cy={48}
              r={42}
              fill="none"
              stroke={colors.primary}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={264}
              strokeDashoffset={180}
            />
          </AnimatedSvg>
          <View style={styles.logoWrapper}>
            <View style={styles.logoRow}>
              <Text style={styles.logoBod}>Bod</Text>
              <Text style={styles.logoIa}>IA</Text>
            </View>
          </View>
        </View>

        <View style={styles.mensagemWrapper}>
          <Text style={styles.mensagem}>{MENSAGENS[passo]}</Text>
        </View>

        <View style={styles.dotsRow}>
          {MENSAGENS.map((mensagem, index) => (
            <View
              key={mensagem}
              style={[
                styles.dot,
                { backgroundColor: index === passo ? colors.primary : colors.border },
              ]}
            />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    padding: 32,
  },
  spinnerWrapper: {
    width: 96,
    height: 96,
  },
  logoWrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 1,
  },
  logoBod: {
    fontFamily: fonts.heading800,
    fontSize: 15,
    color: colors.textPrimary,
  },
  logoIa: {
    fontFamily: fonts.heading800,
    fontSize: 15,
    color: colors.primary,
  },
  mensagemWrapper: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mensagem: {
    fontFamily: fonts.body400,
    fontSize: 16,
    color: colors.textPrimary,
    maxWidth: 280,
    lineHeight: 22,
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
