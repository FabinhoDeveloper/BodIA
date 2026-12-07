# BodIA

App de fitness (Expo / React Native) com onboarding personalizado e acompanhamento diário de treino, dieta e hidratação. O cálculo do plano de treino/dieta pelo backend ainda não foi implementado — o app hoje cobre toda a jornada de cadastro e a experiência principal com dados mockados no cliente.

## Stack

- **Expo SDK 54** / React Native 0.81 / React 19
- **React Navigation** — `@react-navigation/native-stack` (fluxo de auth/onboarding) + `@react-navigation/bottom-tabs` (app principal)
- **Context API** — sem Redux/MobX/etc., estado global via `OnboardingContext` e `AppContext`
- **react-native-keyboard-controller** — teclado que não sobrepõe inputs (`KeyboardAwareScrollView`)
- **react-native-reanimated** / **react-native-worklets** — dependências do keyboard-controller
- **@react-native-community/datetimepicker** — seletor de data de nascimento
- **react-native-svg** — todos os ícones do app
- **@expo-google-fonts** (Montserrat + Inter) — tipografia

Todas as dependências nativas usadas são compatíveis com **Expo Go** (não é necessário dev client / build customizado para rodar o projeto).

## Estrutura de pastas

```
src/
  screens/      # uma tela por arquivo, sem subpastas
  components/   # componentes reutilizáveis (botões, campos, cards, ícones)
  navigation/   # AppNavigator (stack raiz) + MainTabNavigator (abas do app)
  contexts/     # OnboardingContext + AppContext (Context API)
  constants/    # theme.js (cores e fontes)
```

Por decisão de arquitetura, as pastas são flat (sem sub-diretórios por feature).

## Como rodar

```bash
npm install
npm start          # abre o Metro / Expo Go
npm run android     # ou
npm run ios
npm run web
```

## Fluxo implementado

### Autenticação e onboarding

`Welcome → Login | Signup → (onboarding, se novo usuário) → Resumo → Success → MainApp`

- **Welcome** — tela inicial, "Começar" (onboarding) ou "Já tenho conta" (login).
- **Login** — e-mail/senha, validação simples (mock, sem backend real).
- **Onboarding** (7 passos, com barra de progresso no header):
  1. Sobre você — sexo biológico + **data de nascimento** (via calendário nativo)
  2. Medidas — peso, altura, % gordura corporal (opcional)
  3. Rotina de atividade
  4. Nível de experiência
  5. Objetivo (perder gordura / manter / ganhar massa)
  6. Treino — dias disponíveis por semana (stepper)
  7. Restrições — alimentares e físicas, com chips + opção "Outro" (texto livre)
- **Signup** — primeiro nome, sobrenome, e-mail, senha, confirmação, termos. Monta e dá `console.log` do payload que seria enviado ao backend (conta + perfil serializado).
- **Resumo** — revisão de todos os dados coletados no onboarding antes de confirmar a conta (só aparece no fluxo vindo do onboarding).
- **Success** — confirmação de conta criada / login bem-sucedido, com botão para entrar no app ou reiniciar o fluxo.

### App principal (`MainApp`, bottom tabs)

- **Início** — saudação (primeiro nome), card de hidratação (+250ml/+500ml), card de calorias/macros consumidos no dia, resumo do treino do dia (atalho para o detalhe).
- **Treino** — lista dos treinos da semana (A/B/C) → tela de detalhe do treino → sessão ativa (cronômetro, séries com peso/reps, temporizador de descanso, "finalizar exercício") → tela de resumo pós-treino (duração, séries, volume).
- **Dieta** — refeições do dia com itens, calorias e botão "marcar feito", progresso calórico do dia.
- **Perfil** — dados do usuário, estatísticas (peso/altura/objetivo), menu (inclui "Sair", que reseta o estado e volta à tela inicial).

## Estado (dados mockados)

Ainda não há integração com backend — todo dado do app principal (hidratação, refeições, treinos, progresso) vive em `AppContext` com valores iniciais fixos, resetados ao deslogar. O `OnboardingContext` guarda o perfil coletado no onboarding e expõe `serializeProfileForBackend`, que já prepara o formato que seria enviado ao backend para gerar o plano de treino/dieta.

## Design

As telas foram implementadas a partir de um projeto no Claude Design (arquivo `BodIA.dc.html`), reaproveitando paleta, tipografia e componentes visuais definidos lá (fundo escuro `#0B0B0D`, acento lima `#C8F135`, lavanda `#C4B5FD`, Montserrat + Inter).

## Próximos passos

- Integração real com backend (auth, geração de plano de treino/dieta, persistência)
- Edição de perfil, metas nutricionais e preferências alimentares (itens do menu do Perfil ainda sem ação)
- Persistência local dos dados entre sessões do app (hoje tudo é perdido ao fechar o app)
