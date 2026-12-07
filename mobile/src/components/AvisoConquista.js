import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts } from '../constants/theme';

/**
 * Faixa de parabéns dentro de um card — usada pela hidratação (Home) e pela
 * dieta (Dieta).
 *
 * Fica no card, e não num Alert: um popup a cada copo d'água ou refeição
 * exigiria um toque para sumir e transformaria um elogio em interrupção.
 *
 * O componente controla o PRÓPRIO tempo de vida e avisa por `onFim` quando
 * expira. Deixar o timer na tela obrigaria cada uma a repetir o `setTimeout`,
 * o `clearTimeout` da troca de mensagem e o da desmontagem — três chances de
 * esquecer uma e disparar um setState em tela morta.
 *
 * O chamador deve montar com `key={aviso.id}`: assim uma mensagem nova remonta
 * o componente e a animação recomeça, mesmo quando o texto é igual ao anterior.
 *
 * @param aviso  { tipo: 'registro' | 'meta', titulo, detalhe }
 * @param icone  ícone do estado normal — a meta troca sozinha para o troféu
 * @param onFim  chamado quando o tempo acaba
 */
export default function AvisoConquista({ aviso, icone, onFim }) {
  const opacidade = useRef(new Animated.Value(0)).current;
  const deslocamento = useRef(new Animated.Value(-6)).current;
  // Ref para o efeito não depender da identidade do onFim: uma função nova a
  // cada render do pai reiniciaria o timer sem parar.
  const onFimRef = useRef(onFim);
  onFimRef.current = onFim;

  const daMeta = aviso.tipo === 'meta';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacidade, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(deslocamento, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start();

    // A meta fica mais tempo: é conquista do dia, não um registro a mais.
    const timer = setTimeout(() => onFimRef.current?.(), daMeta ? 5000 : 3000);
    return () => clearTimeout(timer);
  }, [opacidade, deslocamento, daMeta]);

  const corIcone = daMeta ? colors.onPrimary : colors.primary;

  return (
    <Animated.View
      style={[
        styles.aviso,
        daMeta && styles.avisoMeta,
        { opacity: opacidade, transform: [{ translateY: deslocamento }] },
      ]}
    >
      {daMeta ? <IconeTrofeu cor={corIcone} /> : icone}
      <View style={styles.textos}>
        <Text style={[styles.titulo, daMeta && styles.textoMeta]}>{aviso.titulo}</Text>
        <Text style={[styles.detalhe, daMeta && styles.textoMeta]}>{aviso.detalhe}</Text>
      </View>
    </Animated.View>
  );
}

/** Troféu — o ícone de toda meta fechada, seja de água ou de dieta. */
function IconeTrofeu({ cor }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M10 19h4M12 14v5"
        stroke={cor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    // Mesmo tint translúcido do primary já usado nos chips e ícones.
    backgroundColor: 'rgba(200,241,53,0.12)',
  },
  // A meta troca o tint pelo primary cheio: é a única coisa do card que merece
  // se destacar mais que os próprios números.
  avisoMeta: {
    backgroundColor: colors.primary,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontFamily: fonts.heading600,
    fontSize: 13,
    color: colors.primary,
  },
  detalhe: {
    fontFamily: fonts.body400,
    fontSize: 11,
    color: colors.textSecondary,
  },
  textoMeta: {
    color: colors.onPrimary,
  },
});
