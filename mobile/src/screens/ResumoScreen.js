import { View, Text, ScrollView, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import HeaderNav from '../components/HeaderNav';
import SummaryRow from '../components/SummaryRow';
import PrimaryButton from '../components/PrimaryButton';
import { useOnboarding } from '../contexts/OnboardingContext';
import { colors, fonts } from '../constants/theme';

const ACTIVITY_TITLES = {
  sedentario: 'Sedentário',
  leve: 'Leve',
  moderado: 'Moderado',
  intenso: 'Intenso',
  atleta: 'Atleta',
};
const EXPERIENCE_TITLES = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};
const GOAL_TITLES = {
  perder: 'Perder gordura',
  manter: 'Manter',
  ganhar: 'Ganhar massa',
};
const SPLIT_TEXT = {
  2: 'Full body',
  3: 'Push / Pull / Legs',
  4: 'Superior / Inferior',
  5: 'Upper/Lower + Push/Pull/Legs',
  6: 'Push / Pull / Legs x2',
};

function formatRestrictions(list, outroActive, outroText) {
  const items = [...list];
  if (outroActive && outroText.trim()) items.push(outroText.trim());
  return items.length > 0 ? items.join(', ') : 'Nenhuma';
}

function formatDate(date) {
  if (!date) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function ResumoScreen({ navigation, route }) {
  const { profile } = useOnboarding();
  const payload = route.params?.payload ?? null;

  const sexoLabel = profile.sexo === 'M' ? 'Masculino' : profile.sexo === 'F' ? 'Feminino' : '—';
  const gorduraLabel = profile.gordura ? `${profile.gordura}%` : 'Não informado';
  const dietLabel = formatRestrictions(
    profile.restrAlim,
    profile.restrAlimOutroActive,
    profile.restrAlimOutroText,
  );
  const physLabel = formatRestrictions(
    profile.restrFisica,
    profile.restrFisicaOutroActive,
    profile.restrFisicaOutroText,
  );

  return (
    <Screen style={styles.container}>
      <HeaderNav title="Confirme seus dados" onBack={() => navigation.goBack()} />
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados pessoais</Text>
          <View style={styles.card}>
            <SummaryRow label="Sexo biológico" value={sexoLabel} />
            <SummaryRow label="Data de nascimento" value={formatDate(profile.dataNascimento)} />
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medidas</Text>
          <View style={styles.card}>
            <SummaryRow label="Peso" value={profile.peso ? `${profile.peso} kg` : '—'} />
            <SummaryRow label="Altura" value={profile.altura ? `${profile.altura} cm` : '—'} />
            <SummaryRow label="% de gordura corporal" value={gorduraLabel} />
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rotina de treino</Text>
          <View style={styles.card}>
            <SummaryRow
              label="Nível de atividade"
              value={ACTIVITY_TITLES[profile.atividade] ?? '—'}
            />
            <SummaryRow
              label="Nível de experiência"
              value={EXPERIENCE_TITLES[profile.experiencia] ?? '—'}
            />
            <SummaryRow label="Objetivo" value={GOAL_TITLES[profile.objetivo] ?? '—'} />
            <SummaryRow
              label="Dias por semana"
              value={`${profile.dias} dias · ${SPLIT_TEXT[profile.dias]}`}
            />
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dieta</Text>
          <View style={styles.card}>
            <SummaryRow label="Refeições por dia" value={`${profile.refeicoes} refeições`} />
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Restrições</Text>
          <View style={styles.card}>
            <SummaryRow label="Alimentares" value={dietLabel} />
            <SummaryRow label="Físicas / lesões" value={physLabel} />
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          title="Confirmar e ver meu plano"
          onPress={() =>
            navigation.navigate('Gerando', {
              payload,
              destino: { rota: 'PlanoResumo' },
            })
          }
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
  content: {
    flex: 1,
  },
  contentInner: {
    padding: 16,
    paddingHorizontal: 24,
    gap: 24,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  footer: {
    padding: 24,
    paddingTop: 8,
  },
});
