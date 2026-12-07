import { createContext, useContext, useState } from 'react';

const initialProfile = {
  sexo: null,
  dataNascimento: null,
  peso: '',
  altura: '',
  gordura: '',
  atividade: null,
  experiencia: null,
  objetivo: null,
  dias: 4,
  refeicoes: 4,
  restrAlim: [],
  restrAlimOutroActive: false,
  restrAlimOutroText: '',
  restrFisica: [],
  restrFisicaOutroActive: false,
  restrFisicaOutroText: '',
};

export function serializeProfileForBackend(profile) {
  const restricoesAlimentares = [...profile.restrAlim];
  if (profile.restrAlimOutroActive && profile.restrAlimOutroText.trim()) {
    restricoesAlimentares.push(profile.restrAlimOutroText.trim());
  }

  const restricoesFisicas = [...profile.restrFisica];
  if (profile.restrFisicaOutroActive && profile.restrFisicaOutroText.trim()) {
    restricoesFisicas.push(profile.restrFisicaOutroText.trim());
  }

  return {
    sexo: profile.sexo,
    dataNascimento: profile.dataNascimento ? profile.dataNascimento.toISOString().slice(0, 10) : null,
    peso: Number(profile.peso),
    altura: Number(profile.altura),
    percentualGordura: profile.gordura ? Number(profile.gordura) : null,
    nivelAtividade: profile.atividade,
    nivelExperiencia: profile.experiencia,
    objetivo: profile.objetivo,
    diasPorSemana: profile.dias,
    numeroRefeicoes: profile.refeicoes,
    restricoesAlimentares,
    restricoesFisicas,
  };
}

const OnboardingContext = createContext(undefined);

export function OnboardingProvider({ children }) {
  const [profile, setProfile] = useState(initialProfile);

  const updateField = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const toggleChip = (listKey, label) => {
    setProfile((prev) => {
      const list = prev[listKey];
      const next = list.includes(label)
        ? list.filter((item) => item !== label)
        : [...list, label];
      return { ...prev, [listKey]: next };
    });
  };

  const resetProfile = () => setProfile(initialProfile);

  const value = {
    profile,
    updateField,
    toggleChip,
    resetProfile,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
