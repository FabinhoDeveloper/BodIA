import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import Screen from '../components/Screen';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { useApp } from '../contexts/AppContext';
import { colors, fonts } from '../constants/theme';

export default function SuccessScreen({ navigation, route }) {
  const { resetProfile } = useOnboarding();
  const { resetApp } = useApp();
  const type = route.params?.type ?? 'login';

  const title = type === 'login' ? 'Bem-vindo de volta!' : 'Conta criada!';

  const handleGoToApp = () => {
    navigation.reset({ index: 0, routes: [{ name: 'MainApp' }] });
  };

  const handleReset = () => {
    resetProfile();
    resetApp();
    navigation.popToTop();
  };

  return (
    <Screen style={styles.container}>
      <View style={styles.iconCircle}>
        <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 12l6 6L20 6"
            stroke={colors.primary}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>
        A geração do seu plano (treino + dieta) é a próxima etapa — fica para a próxima rodada de
        design.
      </Text>
      <View style={styles.actions}>
        <PrimaryButton title="Ir para o app" onPress={handleGoToApp} />
        <PrimaryButton title="Voltar ao início" variant="ghost" onPress={handleReset} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    padding: 32,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.heading700,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  description: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 22,
  },
  actions: {
    width: '100%',
    maxWidth: 260,
    gap: 8,
    marginTop: 8,
  },
});
