@AGENTS.md

# BodIA — Mobile

App de fitness (Expo / React Native) com onboarding personalizado e acompanhamento diário de treino, dieta e hidratação. O app cobre toda a jornada de cadastro/onboarding e a experiência principal com dados reais do backend: o plano vem do `GET /api/plano`, e **hidratação, refeições, treinos executados e peso são persistidos**.

A sessão é por **token JWT**: `iniciarSessao` guarda token e id, o interceptor de `services/api.js` injeta o `Authorization` em toda requisição, e um 401 derruba a sessão e leva ao Welcome. Nenhuma chamada carrega `usuarioId` — o servidor o lê do token.

O que **ainda vive só em memória** é o treino EM ANDAMENTO: as séries digitadas, o cronômetro e o descanso. Isso é rascunho, não registro — só vira dado quando o usuário finaliza e o backend grava. Fechar o app no meio de um treino perde o que foi digitado, e é uma perda aceita: persistir cada tecla exigiria uma rota por série.

Este documento registra o padrão de código e visual já em uso no projeto. **Qualquer tela, componente ou feature nova deve seguir estes padrões** — reutilizar os componentes existentes em vez de recriar, seguir a mesma estrutura de arquivo, os mesmos tokens de tema e a mesma composição de layout descritos abaixo.

## Contexto do produto (fundamentação teórica)

O projeto (TCC) tem como diferencial evitar os dois problemas mais comuns em apps fitness: falta de personalização e planos gerados por IA pura (sujeitos a alucinação, erro aritmético e falta de determinismo). A arquitetura do backend é híbrida, em duas camadas com responsabilidades segregadas (ambas já implementadas — `CalculoService` e `PlanoService`/`PromptService`):

1. **Motor determinístico** — calcula TMB (equação de Mifflin-St Jeor), TDEE (TMB × fator de atividade 1,2–1,9), meta calórica por objetivo (déficit/manutenção/superávit) e distribuição de macros conforme *Position Stands* da ISSN: proteína 1,4–2,0 g/kg (2,3–3,1 g/kg de massa magra em déficit), carboidrato 8–12 g/kg em alto volume, gordura 20–35% das kcal. Único responsável pelos números — nunca delega cálculo ao LLM.
2. **LLM** — atua como redator: recebe os valores já calculados + catálogos de alimentos/exercícios via prompt engineering (system prompt cita a literatura que embasa cada limite) e escolhe itens desses catálogos, sem realizar cálculo independente. Hoje é um modelo de chat da **OpenAI**, em três chamadas separadas (escolher os alimentos, dosar as porções, montar o treino) — uma chamada só, tentando fazer tudo, saía lenta e errava. Justificativa: LLMs alucinam e falham em raciocínio aritmético multi-etapa, então o cálculo fica fora do escopo generativo. A fundamentação teórica do projeto também descreve RAG (Retrieval-Augmented Generation) como camada intermediária, mas a implementação optou por não usá-lo — a fundamentação científica entra como texto fixo no system prompt, não recuperada de um banco vetorial.

Implicação prática para o mobile: qualquer tela que hoje mostra dados mockados de treino/dieta (calorias, macros, divisão de treino) representa a **saída esperada** desse motor determinístico + LLM — ao integrar com o backend, os contratos de dados devem manter essa separação (números vêm de um endpoint determinístico, texto explicativo vem de um endpoint com LLM).

## Stack

- Expo SDK 54 / React Native 0.81 / React 19
- React Navigation — `native-stack` (auth/onboarding) + `bottom-tabs` (app principal, com `TabBar` custom)
- Context API pura (sem Redux/MobX) — `OnboardingContext` + `AppContext`
- `react-native-keyboard-controller` (`KeyboardAwareScrollView`) para telas com input
- `react-native-svg` para **todos** os ícones (nenhuma lib de ícones, nenhum asset de imagem para ícone)
- `@expo-google-fonts` (Montserrat + Inter)
- `axios` — cliente HTTP, instância única em `src/services/api.js`
- `expo-constants` — só para resolver o IP do host (ver seção de API abaixo)
- Tudo compatível com **Expo Go** — não usar módulo nativo que exija dev client custom sem alinhar antes

## Estrutura de pastas (flat, por decisão de arquitetura)

```
src/
  screens/      # uma tela por arquivo, sem subpastas
  components/   # componentes reutilizáveis
  navigation/   # AppNavigator (stack raiz) + MainTabNavigator (abas)
  contexts/     # OnboardingContext + AppContext
  services/     # api.js (instância axios) + um módulo por recurso
  constants/    # theme.js (cores/fontes), semana.js, perfil.js, termos.js
```

Não criar subpastas por feature. Não criar uma pasta `utils/` ou `hooks/` a menos que já exista necessidade real e repetida.

## Design tokens (`src/constants/theme.js`)

```js
colors = {
  background: '#0B0B0D',   // fundo de tela
  surface:    '#16161A',   // cards, inputs, superfícies elevadas
  border:     '#1F1F26',   // divisores/bordas sutis
  textPrimary:   '#F5F5F7',
  textSecondary: '#9A9AA5',
  primary:   '#C8F135',    // lima — ação primária, seleção, destaque
  onPrimary: '#0B0B0D',    // texto sobre fundo primary
  secondary: '#C4B5FD',    // lavanda — ações secundárias (ghost/outline)
  error:     '#FF6B6B',
}

fonts = {
  heading600: 'Montserrat_600SemiBold',  // títulos de card, botões
  heading700: 'Montserrat_700Bold',      // títulos de tela, saudação
  heading800: 'Montserrat_800ExtraBold', // hero (Welcome, Success)
  body400: 'Inter_400Regular',           // texto padrão, labels, placeholders
  body500: 'Inter_500Medium',
  body600: 'Inter_600SemiBold',
}
```

**Regra:** nunca usar hex/cor solta em um componente — sempre importar de `theme.js`. A única exceção aceita no código atual é `rgba(200,241,53,X)` (tint translúcido derivado do `primary`) para fundos de chip selecionado / ícone em destaque (ex.: `rgba(200,241,53,0.12)` no ícone de card, `rgba(200,241,53,0.15)` no chip selecionado) — siga esse mesmo padrão de opacidade ao criar variações, não invente uma cor nova.

### Escala de espaçamento e raio (observada, não formalizada em constantes — manter a mesma sensação)

- Padding de tela: `20` (telas de tab) / `24` horizontal (telas de onboarding)
- Gap entre seções de conteúdo: `18`–`28`
- Card: `padding: 16–18`, `borderRadius: 16–18`
- Input / botão / date field: `height: 54`, `borderRadius: 14–16`
- Chip: `borderRadius: 100` (pill), `paddingVertical: 10`, `paddingHorizontal: 16`
- Ícone circular/quadrado de destaque (avatar, ícone de card): `borderRadius` ≈ metade da largura (circular) ou `12–14` (squircle)
- Botão de step (`Stepper`), botão de água: `borderRadius: 12–14`

## Padrões de componente (`src/components/`)

Todos seguem o mesmo formato: função componente + `StyleSheet.create` no rodapé do mesmo arquivo (sem arquivo de estilo separado), props simples e sem `PropTypes`/TS.

| Componente | Uso |
|---|---|
| `Screen` | Wrapper de toda tela: `SafeAreaView` + fundo. Sempre a raiz de uma screen. Aceita `edges` para controlar safe area (ex.: telas de tab omitem `bottom` pois o `TabBar` cuida disso). **Não** embrulha os filhos num `TouchableWithoutFeedback` — ver "Rolagem e teclado". |
| `HeaderNav` | Cabeçalho com título, back button opcional (chevron esquerdo) e barra de progresso segmentada opcional (`step`/`total`) — usado no fluxo de onboarding (8 passos). |
| `PrimaryButton` | Botão de ação. `variant`: `primary` (fundo lima, texto `onPrimary`), `ghost` (transparente, texto lavanda), `outline` (borda `border`, texto lavanda, largura automática). Sempre `activeOpacity={0.85}`. Suporta `disabled`. |
| `TextField` | Input com label acima, fundo `surface`, borda transparente → `primary` no foco → `error` em erro. Suporta `secureTextEntry` (toggle de visibilidade com ícone svg de olho), `suffix` (ex.: unidade de medida), `helperText`/`errorText`. |
| `DateField` | Mesmo visual do `TextField`, abre `DateTimePicker` nativo (`themeVariant="dark"`) ao tocar. Aceita `maximumDate`/`minimumDate` e `helperText` — sempre que a faixa for restrita, explique o porquê pelo `helperText`: o picker só apaga as datas fora dela, sem dizer o motivo. Os limites de nascimento (14 a 100 anos, na `OnboardingSobreVoceScreen`) espelham `IDADE_MIN`/`IDADE_MAX` do backend, e existem para o usuário não descobrir a recusa oito passos depois, na geração do plano. |
| `Chip` | Pill selecionável (multi-seleção de restrições, etc.). Selecionado = fundo tint do primary + borda primary + texto primary. |
| `SelectableCard` | Card com título + descrição + indicador tipo rádio (dot) à direita — usado em seleção única (objetivo, nível de experiência etc.). |
| `Checkbox` | Quadrado 20×20 arredondado, marcado = fundo primary + check svg. |
| `Stepper` | Linha `− valor +` para número inteiro (dias de treino por semana, refeições por dia). |
| `SummaryRow` | Linha label (esquerda, secundário) / valor (direita, primário) — usada na tela de Resumo do onboarding. |
| `ProgressBar` | Barra de progresso simples (`track` + `fill`), `trackColor` configurável — usada em hidratação/calorias no Home e no header do onboarding. |
| `TabBar` | Bottom tab bar custom (ícones inline svg, cor `primary` quando ativo / `textSecondary` inativo, label 11px, respeita `insets.bottom`). |
| `ChevronRight` | Ícone de seta reutilizável (navegação em linha, menus). |
| `AvisoConquista` | Faixa de parabéns dentro de um card (hidratação na Home, dieta na Dieta). Controla o **próprio** tempo de vida e avisa por `onFim` — deixar o timer na tela obrigaria cada uma a repetir `setTimeout`, o `clearTimeout` da troca de mensagem e o da desmontagem. Montar com `key={aviso.id}` para a animação recomeçar a cada mensagem. Troca sozinho para o troféu quando `tipo === 'meta'`. |

**Ícones:** sempre `react-native-svg` inline, definidos como função local no próprio arquivo (padrão do `TabBar`) ou como componente dedicado em `components/` se reutilizado em mais de um lugar (padrão do `ChevronRight`). Nunca importar biblioteca de ícones nem usar `Image`/PNG para ícone de UI. `stroke`/`fill` sempre vindo de `colors`.

## Padrões de composição de tela (`src/screens/`)

**Telas de onboarding / fluxo linear** (auth, onboarding, resumo):
```
<Screen>
  <HeaderNav title="…" step={n} total={8} onBack={...} />
  <KeyboardAwareScrollView
    contentContainerStyle={{ padding 16/24, gap 24-28 }}
    keyboardShouldPersistTaps="handled"
    bottomOffset={20}
  >
    {/* campos */}
  </KeyboardAwareScrollView>
  <View style={styles.footer /* padding 24 */}>
    <PrimaryButton title="Continuar" disabled={...} onPress={...} />
  </View>
</Screen>
```
Botão de avançar sempre fixo no rodapé, fora do scroll, e `disabled` até os campos obrigatórios do passo estarem preenchidos.

**Telas do app principal** (tabs — Home, Treino, Dieta, Perfil):
```
<Screen edges={['top','left','right']}>
  <ScrollView
    contentContainerStyle={{ padding: 20, paddingTop: 24, gap: 18 }}
    keyboardShouldPersistTaps="handled"
    keyboardDismissMode="on-drag"
  >
    {/* cards com backgroundColor: surface, borderRadius: 18, padding: 18 */}
  </ScrollView>
</Screen>
```
`edges` omite `bottom` porque o `TabBar` já cobre a safe area inferior.

### Rolagem e teclado

**Todo container de rolagem declara as duas props de teclado**, `ScrollView` e
`KeyboardAwareScrollView` igual:

```jsx
<ScrollView
  style={styles.scrollView}
  contentContainerStyle={styles.content}
  keyboardShouldPersistTaps="handled"
  keyboardDismissMode="on-drag"
>
```

`keyboardShouldPersistTaps="handled"` entrega o toque ao botão em vez de gastá-lo fechando o teclado; `keyboardDismissMode="on-drag"` fecha o teclado quando a rolagem começa. Nas telas sem input elas são inofensivas, e ficam em todas para o padrão ser um só.

**Nunca envolver a tela num `TouchableWithoutFeedback` para fechar o teclado.** Ele não renderiza nada: clona o filho e injeta nele os handlers do responder de toque. O `View` de `flex: 1` que embrulha a tela passa a reivindicar o toque assim que o dedo encosta, e o `ScrollView` de dentro só rola depois de arrancar o responder dele. No Android — Expo Go e APK, agravado por `newArchEnabled: true` — isso fazia o primeiro swipe não pegar em tela nenhuma. As duas props acima cobrem o fechamento do teclado sem custar o gesto.

O `AppContext` é consumido por quase toda tela, incluindo o `AppNavigator`. **Handler novo entra com `useCallback`, e o objeto de `value` continua dentro do `useMemo`** — sem isso todo consumidor re-renderiza a cada mudança de estado, o que derruba quadros durante a rolagem (o caso visível era o cronômetro de `TreinoSessaoScreen`, que re-renderizava a árvore 1×/s).

Outras convenções observadas:
- Textos hardcoded em pt-BR (sem i18n).
- Export default de função nomeada por tela/componente.
- Estado local com `useState`; estado compartilhado só via os dois contexts existentes — não introduzir Redux/Zustand/etc.
- Estado ainda local (só o treino concluído) centralizado em `AppContext`, resetado no logout — não espalhar pela tela.
- **Estado que o backend persiste não entra em `registro`.** Hidratação, dieta e treinos feitos moram em estados próprios (`hidratacao`, `dieta`, `treinos`), carregados por `carregarHidratacao`/`carregarDieta`/`carregarTreinos` e sempre substituídos pela resposta da API. Em `registro` sobrou só a sessão de treino em andamento, que é rascunho.
- **Nada derivável ganha campo próprio.** `sessoesFeitas` é um `Set` derivado de `treinos` no `AppContext`, e não um campo vindo da API: duas cópias do mesmo fato divergem — a mesma razão pela qual a resposta de refeição não traz `refeicoesFeitas`.
- **As opções do perfil vivem em `constants/perfil.js`**, não dentro das telas de onboarding: a tela de edição de perfil mostra as mesmas listas, e duas cópias fariam o usuário ver textos diferentes para a mesma escolha. Os `id` precisam bater com os aceitos pelo backend (`perfil.mapper.ts`).
- **Não somar macros no cliente.** Quem soma o consumido é o backend, e `dieta.consumido` já vem pronto. A antiga `somarConsumido` foi removida: ela filtrava o plano ATIVO pelos ids marcados, então uma refeição registrada antes de o usuário gerar um plano novo desaparecia da conta.
- **Uma sessão de treino pode acontecer em mais de um dia.** `sessao.diasSemana` é lista (Upper 2x/semana vira `["Segunda", "Quinta"]`), e a `TreinoScreen` renderiza **um card por dia**, em ordem cronológica. Antes era um dia por sessão, e quem pedia 4 dias de treino via 2 cards — os outros dois eram descartados. Os nomes dos dias vivem em `constants/semana.js` e precisam bater com `DIAS_POR_QUANTIDADE` no backend.
- `OnboardingContext` expõe `serializeProfileForBackend` — é o contrato de payload que será enviado ao backend; ao adicionar campo novo ao onboarding, atualizar esse serializer também.

## Comunicação com o backend (`src/services/api.js`)

Instância única do axios, usada por qualquer chamada futura ao backend:

```js
import api, { API_BASE_URL } from '../services/api';

const response = await api.get('/health');
```

⚠️ **Hoje o axios NÃO usa `API_BASE_URL`**: o `baseURL` está fixo em `LOCAL_URL`, um IP de rede local, para desenvolver contra o backend da máquina. Enquanto estiver assim, o `.env` e os scripts `start:aws`/`start:local` não têm efeito nenhum — qualquer build sai procurando aquele IP. **Antes de gerar APK para demonstração, troque `baseURL` para `API_BASE_URL`.** Já saiu build apontando pro notebook de alguém por causa dessa linha, sem nada acusar.

`API_BASE_URL` resolve em duas etapas, nessa ordem de prioridade:

1. **`EXPO_PUBLIC_API_URL`** (definida em `mobile/.env`, comitado — não é segredo, qualquer `EXPO_PUBLIC_*` já vai embutida no bundle JS mesmo). Hoje aponta para `https://bodia.duckdns.org/api`, o backend na EC2 atrás de nginx com TLS (RNF08). Vence sempre que estiver definida.
2. **Resolução automática pelo IP do Metro** (`Constants.expoConfig.hostUri`), como fallback quando a env var não existe — útil só para dev local, com o backend rodando na própria máquina (`localhost` não serve: só funciona no simulador iOS, não no Android nem em device físico).

### Token de sessão

O token fica **em memória**, em `services/api.js`, e não é lido do `AsyncStorage` a cada requisição: o interceptor ficaria assíncrono e cobraria um acesso a disco por chamada, e o valor mudaria por baixo de uma requisição em voo. Quem persiste é `sessaoService`; o `api` só carrega a cópia usada no cabeçalho.

`sessaoService` grava token e id **juntos**, numa operação só, e os apaga juntos. Separá-los abriria a janela em que o app tem um sem o outro — e um `usuarioId` sem token faria o `AppNavigator` julgar que há sessão para restaurar, buscar o plano e tomar 401 na cara do usuário.

O interceptor de resposta só derruba a sessão **se havia uma**: um 401 do próprio login é credencial errada, e deslogar ali apagaria a mensagem de erro antes de o usuário a ler. Quem decide para onde levar é o `AppNavigator`, via `registrarExpiracaoDeSessao` — este módulo não conhece o React Navigation.

**Alternar entre AWS e backend local sem editar o `.env` na mão:**

```bash
npm run start:aws     # backend de prod na EC2 (o padrão do .env) — só força limpar o cache do Metro
npm run start:local   # backend local — zera EXPO_PUBLIC_API_URL pro terminal, cai no fallback do IP do Metro
```

Uma variável já definida no shell **vence** o valor do `.env` (comportamento padrão do carregamento de env do Expo — confirmado testando `@expo/env` diretamente) — é por isso que `start:local` funciona só exportando a variável vazia, sem precisar comentar nem apagar nada do `.env` comitado. O `-c` em ambos os scripts não é cosmético: variável de ambiente nova só é lida com o bundle recompilado, e o Metro cacheia agressivamente — sem o `-c` a troca não teria efeito nenhum, mesmo reiniciando o `expo start`.

**Android e HTTP puro**: o `app.json` ainda registra o plugin `expo-build-properties` com `android.usesCleartextTraffic: true`. Isso vinha de quando a API só existia em HTTP; agora que `EXPO_PUBLIC_API_URL` aponta para HTTPS, a flag só serve ao fallback de dev local (`npm run start:local`, que resolve o IP do Metro em `http://`). Sem ela, um **APK standalone** não abriria conexão em texto claro — o Android bloqueia por padrão desde a API 28. O Expo Go permite HTTP independentemente da flag.

Não criar uma instância de axios nova por tela/serviço — sempre importar `api` daqui. Não fazer `fetch` direto. O `timeout` de 210s é proposital: precisa ser maior que o timeout do backend com o LLM (180s), para o app receber o erro do servidor em vez de desistir antes dele — mas ainda existe um teto, então um host errado não trava a tela pra sempre sem nunca mostrar erro.

### Onde a escrita É otimista, e onde não é

Não é uma regra única — depende do que se perde ao errar:

| ação | otimista? | por quê |
|---|---|---|
| água, refeição | **sim** | esperar a rede a cada copo deixa o botão com atraso visível; o custo de errar é desfazer uma linha |
| abrir treino | não | o resultado da chamada É necessário (o `registroTreinoId` que o finalizar usa), e o usuário já espera um instante ao tocar "Começar" |
| finalizar treino | não | um treino "concluído" que o servidor recusou sumiria do histórico na próxima abertura, e o usuário teria perdido o que digitou sem nunca saber |
| peso, perfil, exclusão | não | são formulários, com botão que já mostra "Salvando…" |

As três que não são otimistas devolvem `false` (ou lançam) quando nada foi gravado, e a tela **não navega** — o rascunho continua ali para tentar de novo.

### Escrita otimista (hidratação e dieta)

`addWater`, `desfazerAgua` e `toggleRefeicao` alteram a tela **antes** da resposta: esperar a rede a cada copo d'água ou refeição deixaria o botão com atraso visível. Se a chamada falhar, o handler desfaz o que fez e mostra `Alert` — a tela nunca pode exibir consumo que o servidor não gravou.

O desfazer é a operação **inversa exata** (subtrair o mesmo `ml`, devolver o mesmo registro à lista), e não a volta a um retrato anterior do estado: assim continua correto mesmo que outra atualização entre no meio.

`carregarHidratacao` e `carregarDieta` **nunca rejeitam**, de propósito: o `AppNavigator` derruba a sessão no `catch` da restauração, e uma falha ao buscar um registro não pode deslogar ninguém. Em falha o estado fica `null` e a tela mostra `—`, não `0` — um zero pareceria consumo real.

As três chamadas de cada recurso devolvem o **mesmo** formato (o resumo do dia inteiro), então registrar e desfazer já trazem os totais atualizados e a tela nunca precisa de um `GET` depois de um toque.

### Parabéns: momento contra estado

Os dois recursos separam **comemoração** de **selo**:

- a faixa `AvisoConquista` aparece na *travessia* — o copo que fechou a meta, a refeição que fechou a dieta — comparando o total de antes com o que o **servidor** devolveu, e não com a soma otimista;
- o selo `✓` no cabeçalho é estado puro (`total >= meta`), persiste entre sessões e some se o usuário desmarcar para baixo.

Sem essa separação, todo registro depois da meta comemoraria de novo, e reabrir o app comemoraria uma conquista velha.

**Um módulo de serviço por recurso**, em cima do `api` compartilhado — hoje são `onboardingService`, `usuarioService` (login, plano, e as duas rotas de senha), `perfilService`, `pesoService`, `hidratacaoService`, `refeicaoService`, `treinoService` e `sessaoService` (este último no `AsyncStorage`, não na rede):

```js
import api from './api';

export async function enviarCadastro(payload) {
  const { data } = await api.post('/onboarding', payload);
  return data;
}
```

A tela chama essa função e cuida do estado de UI — nunca monta a requisição por conta própria. Padrão de submit (ver `SignupScreen.handleSubmit`): estado `enviando` que desabilita o botão e troca o `title` durante a chamada, `try/catch/finally`, e no `catch` um `Alert` **sem navegar** — assim uma falha de rede nunca passa despercebida.

## Telas além do onboarding e das abas

Ficam no stack raiz (`AppNavigator`), fora das abas, porque são acessadas de dentro do Perfil ou da aba de Treino:

| Tela | Para quê |
|---|---|
| `TermosScreen` | Aviso legal e política de privacidade (RF36, RNF22). O MESMO texto que o usuário aceita no cadastro e relê pelo Perfil — vive em `constants/termos.js` justamente para não haver duas versões |
| `PesoScreen` | Registrar peso e ver as metas recalculadas (RF33, RF34). Quem recalcula é o servidor; esta tela só exibe |
| `EditarPerfilScreen` | Editar perfil (RF10). Envia só o que mudou, comparando com o carregado — é o que permite ao servidor saber se precisa recalcular |
| `AlterarSenhaScreen` | Troca de senha dentro da conta (RF03): senha atual + nova 2x. A resposta traz um **token novo**, instalado com `iniciarSessao` antes de qualquer outra chamada — a troca invalida todos os tokens anteriores, inclusive o deste aparelho. Senha atual errada volta **400**, não 401, para o interceptor não derrubar a sessão |
| `EsqueciSenhaScreen` | Pede o link de redefinição por e-mail (RF03); chega do "Esqueci minha senha" do Login, já com o e-mail digitado. A confirmação é a mesma para qualquer e-mail — o servidor não diz se a conta existe. A senha nova é escolhida numa **página web do backend** que o link abre, não no app (não há deep link) |
| `ExcluirContaScreen` | Exclusão permanente (RF35, LGPD). É uma TELA e não um `Alert`: a senha precisa ser digitada e o usuário precisa ler o que será apagado |
| `HistoricoTreinoScreen` | Histórico de treinos (RF27). Busca direto pelo serviço, sem passar pelo `AppContext`: é consumida por uma tela só e cresce sem limite |

O botão **"Gerar plano novo"** (RF20) não abre tela: confirma por `Alert` e reusa a `GerandoScreen` com `regenerar: true`. A animação, as mensagens e o bloqueio do botão voltar são os mesmos — a espera é a mesma chamada ao modelo.

### O plano novo entra em vigor amanhã

`POST /plano/regenerar` grava o plano na hora, mas ele só **passa a valer na virada da meia-noite** quando o dia já tem refeição marcada. A resposta (e o `GET /plano`) é sempre o plano **em vigor**, com um campo a mais:

```js
plano.planoAgendado // { vigenteDe: '2026-09-03' } ou null
```

A resposta da regeneração é `{ plano, conferencia }`, e não o plano cru: o desvio medido pelos validadores viaja junto (RF22), como no onboarding. Antes só o cadastro recebia esse número, e o desvio de um plano regenerado ficava no log do servidor. A `GerandoScreen` avisa por `Alert` quando `conferencia.dentroDoLimite` for `false`, e esse aviso tem precedência sobre o de vigência — se o plano não fechou as metas, é o que o usuário precisa saber primeiro.

O servidor não entrega calado um cardápio fora da meta: cada refeição que não fecha é pedida de novo ao modelo, sozinha (até duas vezes), e ele fica com a melhor versão de cada uma. `conferencia.tentativas` (1 a 3) conta outra coisa — as voltas do plano inteiro, que hoje só acontecem por falha da IA ou treino fora do volume. O `dentroDoLimite: false` que chega ao app é, portanto, o veredito DEPOIS de já ter tentado — não um primeiro resultado ruim. A espera continua na mesma ordem de grandeza (o laço anterior, medido, custava 9,5–11,5 s); a lista de `MENSAGENS` ganhou duas linhas ("Conferindo se o plano fecha suas metas", "Ajustando o cardápio para chegar mais perto") para a tela não repetir "Finalizando os últimos detalhes" enquanto ainda há trabalho.

Isso existe porque trocar o cardápio no meio do dia quebrava a `DietaScreen`: as calorias já comidas continuam contando (o servidor soma pelo FK com a ficha antiga), mas `feitas = new Set(dieta.registros.map((r) => r.refeicaoId))` guarda ids da prescrição ANTIGA, que não batem com nenhum `refeicoes[].id` do plano novo — cabeçalho com 1000 kcal e todos os cards desmarcados. Remarcar o mesmo almoço somava de novo.

Quem depende disso no app:

- **`DietaScreen`** mostra o banner persistente enquanto `plano.planoAgendado` não for nulo (estilo do banner do `SignupScreen`; o `AvisoConquista` não serve, expira sozinho). A palavra "amanhã" é decidida por `descreverVigencia`, comparando com a data do aparelho — o servidor manda a DATA, nunca a palavra, senão a tela aberta pela virada da meia-noite mentiria.
- **`GerandoScreen`** dispara um `Alert` depois do `reset` quando o plano ficou agendado: o cardápio na tela é o mesmo de antes, e sem uma palavra parece que a geração falhou.
- **`PesoScreen`** e **`EditarPerfilScreen`** trocam o texto do "metas recalculadas": havendo plano agendado, o servidor grava as metas novas NELE, e as de hoje não mudam.

Nada disso precisa de estado novo — `planoAgendado` viaja dentro do `plano` que o `AppContext` já guarda.

## Build standalone (EAS)

Identidade do app em `app.json`: nome exibido `BodIA`, `android.package: "com.bodia.app"` — permanente uma vez publicado, não trocar por conveniência. `eas.json` define três perfis, escopo padrão do `eas build:configure`:

- **`preview`** — o que gera o APK pra teste/demo: `distribution: internal` (instala direto no aparelho, sem passar pela Play Store) e `android.buildType: apk` (instalável, diferente do `.aab` que a loja exige). É este o perfil pra rodar `eas build -p android --profile preview`.
- **`production`** — reservado pra quando existir publicação de verdade na Play Store (gera `.aab` por padrão).
- **`development`** — dev client, fora do escopo atual (o projeto roda em Expo Go).

O EAS Build clona o repositório e roda o mesmo carregamento de env do `expo start`/`expo export` — o `.env` comitado (`EXPO_PUBLIC_API_URL`) entra automaticamente no bundle da build, sem precisar duplicar a variável no `eas.json`. Ícones e splash ainda são os padrões do Expo — decisão consciente de deixar assim por enquanto (ver commit de configuração do build).

## O que evitar

- Não hardcodar cor fora de `theme.js` (exceto o tint `rgba(200,241,53,X)` já documentado).
- **Não usar `flex: 0` para segurar a largura de um item numa linha.** No React Native Web isso vira o CSS `flex: 0 1 0%`, cujo `flex-basis: 0%` anula o `width` e deixa o elemento com zero pixel — presente no DOM, invisível na tela, e o comportamento difere do nativo. Declare só `width` e não toque em `flex` (ver `undoButton` na `HomeScreen`). Quando vários botões de uma linha compartilham aparência mas não o mesmo `flex`, extraia o visual num estilo base (`waterButtonBase`) em vez de sobrescrever `flex` depois.
- Não criar subpasta por feature dentro de `src/`.
- Não adicionar lib de estado global, ícones externos ou UI kit — o design é 100% componentes próprios + `react-native-svg`.
- Não adicionar dependência nativa incompatível com Expo Go sem alinhar antes.
- Não implementar cálculo de plano de treino/dieta no cliente ou delegar esse cálculo a uma chamada de LLM direta — isso é papel do motor determinístico do backend (ver seção de fundamentação teórica).
