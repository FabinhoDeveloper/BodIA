import { View, Text, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import PrimaryButton from '../components/PrimaryButton';
import { colors, fonts } from '../constants/theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <Screen style={styles.container}>
      <View style={styles.top}>
        <View style={styles.circleLime} />
        <View style={styles.circleLavender} />
        <View style={styles.logoRow}>
          <Text style={styles.logoBod}>Bod</Text>
          <Text style={styles.logoIa}>IA</Text>
        </View>
        <Text style={styles.tagline}>Treino e dieta calculados pra você</Text>
      </View>
      <View style={styles.actions}>
        <PrimaryButton title="Começar" onPress={() => navigation.navigate('ObSobreVoce')} />
        <PrimaryButton
          title="Já tenho conta"
          variant="ghost"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    paddingTop: 32,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  top: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
  },
  circleLime: {
    position: 'absolute',
    top: '2%',
    right: '-12%',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.primary,
    opacity: 0.14,
  },
  circleLavender: {
    position: 'absolute',
    bottom: '8%',
    left: '-18%',
    width: 150,
    height: 150,
    borderRadius: 36,
    backgroundColor: colors.secondary,
    opacity: 0.08,
    transform: [{ rotate: '18deg' }],
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoBod: {
    fontFamily: fonts.heading800,
    fontSize: 38,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  logoIa: {
    fontFamily: fonts.heading800,
    fontSize: 38,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: fonts.body400,
    fontSize: 17,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 250,
    lineHeight: 25,
  },
  actions: {
    gap: 12,
  },
});
