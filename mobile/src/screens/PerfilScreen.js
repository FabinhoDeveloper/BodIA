import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import Screen from '../components/Screen';
import ChevronRight from '../components/ChevronRight';
import { useApp } from '../contexts/AppContext';
import { useOnboarding } from '../contexts/OnboardingContext';
import { colors, fonts } from '../constants/theme';

// O banco guarda o enum em maiúsculo.
const OBJETIVOS = {
  PERDER: 'Perder gordura',
  MANTER: 'Manter',
  GANHAR: 'Ganhar massa',
};

export default function PerfilScreen({ navigation }) {
  const { plano, resetApp } = useApp();
  const { resetProfile } = useOnboarding();
  const usuario = plano?.usuario;

  /**
   * RF20. Confirma antes porque o plano novo SUBSTITUI o atual: o cardápio e o
   * treino inteiros mudam. O que já foi registrado — treinos feitos, refeições
   * marcadas, água — continua intacto, porque aponta para a ficha antiga, que é
   * desativada e nunca apagada.
   *
   * A troca não é na hora: se o dia já tem refeição marcada, o plano novo é
   * gravado e passa a valer na virada da meia-noite. É o que impede as calorias
   * já comidas de serem medidas contra uma meta nova.
   */
  const handleRegenerar = () => {
    Alert.alert(
      'Gerar um plano novo?',
      'Seu treino e sua dieta serão remontados a partir do seu perfil atual. Se você já registrou alguma refeição hoje, o plano novo entra em vigor amanhã; seu histórico não muda.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Gerar',
          onPress: () =>
            navigation.getParent()?.navigate('Gerando', { regenerar: true }),
        },
      ],
    );
  };

  const handleLogout = () => {
    resetApp();
    resetProfile();
    navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  const menuItems = [
    { label: 'Editar perfil', danger: false, onPress: () => navigation.navigate('EditarPerfil') },
    { label: 'Alterar senha', danger: false, onPress: () => navigation.navigate('AlterarSenha') },
    // Registrar o peso RECALCULA as metas (RF34), então a tela de peso é
    // também onde as metas vigentes são lidas.
    { label: 'Peso e metas', danger: false, onPress: () => navigation.navigate('Peso') },
    { label: 'Gerar plano novo', danger: false, onPress: handleRegenerar },
    // O texto que o usuário aceitou no cadastro precisa continuar acessível
    // depois dele (RNF22) — não basta mostrá-lo uma vez e sumir.
    {
      label: 'Aviso legal e privacidade',
      danger: false,
      onPress: () => navigation.navigate('Termos'),
    },
    { label: 'Sair', danger: true, onPress: handleLogout },
    // LGPD (RF35). Última da lista e destacada como destrutiva: é irreversível.
    {
      label: 'Excluir minha conta',
      danger: true,
      onPress: () => navigation.navigate('ExcluirConta'),
    },
  ];

  return (
    <Screen style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
              <Circle cx={12} cy={8} r={4} stroke={colors.primary} strokeWidth={2} />
              <Path
                d="M4 20c0-4 4-6 8-6s8 2 8 6"
                stroke={colors.primary}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </Svg>
          </View>
          <Text style={styles.userName}>
            {usuario ? `${usuario.nome} ${usuario.sobrenome || ''}`.trim() : 'Atleta'}
          </Text>
          <Text style={styles.userEmail}>{usuario?.email || 'atleta@email.com'}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statColumn}>
            <Text style={styles.statValue}>{usuario?.pesoAtualKg ?? '—'}</Text>
            <Text style={styles.statLabel}>kg</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statColumn}>
            <Text style={styles.statValue}>{usuario?.alturaCm ?? '—'}</Text>
            <Text style={styles.statLabel}>cm</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statColumn}>
            <Text style={styles.statValue}>{OBJETIVOS[usuario?.objetivo] ?? '—'}</Text>
            <Text style={styles.statLabel}>objetivo</Text>
          </View>
        </View>

        <View style={styles.menu}>
          {menuItems.map((item) => (
            <TouchableOpacity key={item.label} style={styles.menuRow} onPress={item.onPress}>
              <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>
                {item.label}
              </Text>
              <ChevronRight />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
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
    paddingTop: 24,
  },
  profileHeader: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingBottom: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontFamily: fonts.heading700,
    fontSize: 18,
    color: colors.textPrimary,
  },
  userEmail: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-around',
    marginBottom: 16,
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
  menu: {
    gap: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
  },
  menuLabel: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.textPrimary,
  },
  menuLabelDanger: {
    color: colors.error,
  },
});
