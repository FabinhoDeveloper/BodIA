import { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useApp } from '../contexts/AppContext';
import { definirToken, registrarExpiracaoDeSessao } from '../services/api';
import { lerSessao, limparSessao } from '../services/sessaoService';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import EsqueciSenhaScreen from '../screens/EsqueciSenhaScreen';
import OnboardingSobreVoceScreen from '../screens/OnboardingSobreVoceScreen';
import OnboardingMedidasScreen from '../screens/OnboardingMedidasScreen';
import OnboardingAtividadeScreen from '../screens/OnboardingAtividadeScreen';
import OnboardingExperienciaScreen from '../screens/OnboardingExperienciaScreen';
import OnboardingObjetivoScreen from '../screens/OnboardingObjetivoScreen';
import OnboardingTreinoScreen from '../screens/OnboardingTreinoScreen';
import OnboardingRefeicoesScreen from '../screens/OnboardingRefeicoesScreen';
import OnboardingRestricoesScreen from '../screens/OnboardingRestricoesScreen';
import GerandoScreen from '../screens/GerandoScreen';
import PlanoResumoScreen from '../screens/PlanoResumoScreen';
import ResumoScreen from '../screens/ResumoScreen';
import SuccessScreen from '../screens/SuccessScreen';
import TermosScreen from '../screens/TermosScreen';
import PesoScreen from '../screens/PesoScreen';
import EditarPerfilScreen from '../screens/EditarPerfilScreen';
import ExcluirContaScreen from '../screens/ExcluirContaScreen';
import AlterarSenhaScreen from '../screens/AlterarSenhaScreen';
import TreinoDetalheScreen from '../screens/TreinoDetalheScreen';
import TreinoSessaoScreen from '../screens/TreinoSessaoScreen';
import TreinoResumoScreen from '../screens/TreinoResumoScreen';
import HistoricoTreinoScreen from '../screens/HistoricoTreinoScreen';
import MainTabNavigator from './MainTabNavigator';
import { colors } from '../constants/theme';

const Stack = createNativeStackNavigator();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
  },
};

export default function AppNavigator() {
  const { carregarPlano, iniciarSessao, resetApp } = useApp();
  // null = ainda decidindo; a tela de carregamento evita o app piscar no
  // Welcome antes de pular para a Home de quem já está logado.
  const [rotaInicial, setRotaInicial] = useState(null);
  const navegacaoRef = useRef(null);

  useEffect(() => {
    async function restaurarSessao() {
      const { usuarioId, token } = await lerSessao();

      if (!usuarioId || !token) {
        // Um sem o outro é sessão pela metade — de uma versão antiga do app ou
        // de uma gravação interrompida. Não dá para autenticar com meia sessão,
        // então limpa antes de mandar para o Welcome.
        await limparSessao();
        setRotaInicial('Welcome');
        return;
      }

      // O token entra no cabeçalho ANTES da primeira requisição: sem isto o
      // carregarPlano abaixo sairia sem Authorization e voltaria 401.
      definirToken(token);

      try {
        // carregarPlano, e não buscarPlano direto: é ele que traz junto a
        // hidratação do dia. Buscar o plano por fora do context deixaria a
        // água sem carregar justamente ao reabrir o app.
        await carregarPlano();
        await iniciarSessao(usuarioId, token);
        setRotaInicial('MainApp');
      } catch {
        // Sessão expirada, usuário que não existe mais ou backend fora do ar:
        // limpa e recomeça, em vez de travar numa tela vazia.
        definirToken(null);
        await limparSessao();
        setRotaInicial('Welcome');
      }
    }

    restaurarSessao();
  }, [carregarPlano, iniciarSessao]);

  /**
   * O token pode expirar com o app aberto — o prazo é de dias, e ninguém fecha
   * o app todo dia. Quando isso acontece o `api` avisa, e é aqui que a sessão
   * vira tela de boas-vindas em vez de uma sequência silenciosa de 401.
   *
   * `navegacaoRef`, e não `navigation`: este componente está ACIMA do
   * NavigationContainer e não recebe a prop.
   */
  useEffect(() => {
    registrarExpiracaoDeSessao(() => {
      resetApp();
      navegacaoRef.current?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    });

    return () => registrarExpiracaoDeSessao(null);
  }, [resetApp]);

  if (!rotaInicial) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navegacaoRef} theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName={rotaInicial}
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="EsqueciSenha" component={EsqueciSenhaScreen} />
        <Stack.Screen name="ObSobreVoce" component={OnboardingSobreVoceScreen} />
        <Stack.Screen name="ObMedidas" component={OnboardingMedidasScreen} />
        <Stack.Screen name="ObAtividade" component={OnboardingAtividadeScreen} />
        <Stack.Screen name="ObExperiencia" component={OnboardingExperienciaScreen} />
        <Stack.Screen name="ObObjetivo" component={OnboardingObjetivoScreen} />
        <Stack.Screen name="ObTreino" component={OnboardingTreinoScreen} />
        <Stack.Screen name="ObRefeicoes" component={OnboardingRefeicoesScreen} />
        <Stack.Screen name="ObRestricoes" component={OnboardingRestricoesScreen} />
        {/* Sem gesto de voltar: sair no meio da geração deixaria a requisição órfã. */}
        <Stack.Screen name="Gerando" component={GerandoScreen} options={{ gestureEnabled: false }} />
        <Stack.Screen name="Resumo" component={ResumoScreen} />
        {/* Plano já gerado: voltar para o cadastro não faz sentido. */}
        <Stack.Screen
          name="PlanoResumo"
          component={PlanoResumoScreen}
          options={{ gestureEnabled: false }}
        />
        <Stack.Screen name="Success" component={SuccessScreen} />
        {/* Fora do fluxo: chega do link do cadastro e do menu do Perfil. */}
        <Stack.Screen name="Termos" component={TermosScreen} />
        <Stack.Screen name="Peso" component={PesoScreen} />
        <Stack.Screen name="EditarPerfil" component={EditarPerfilScreen} />
        <Stack.Screen name="AlterarSenha" component={AlterarSenhaScreen} />
        <Stack.Screen name="ExcluirConta" component={ExcluirContaScreen} />
        <Stack.Screen name="MainApp" component={MainTabNavigator} />
        <Stack.Screen name="TreinoDetalhe" component={TreinoDetalheScreen} />
        <Stack.Screen name="TreinoSessao" component={TreinoSessaoScreen} />
        <Stack.Screen name="TreinoResumo" component={TreinoResumoScreen} />
        <Stack.Screen name="HistoricoTreino" component={HistoricoTreinoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  carregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
