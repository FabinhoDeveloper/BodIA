# BodIA

Aplicativo móvel de treino e alimentação personalizados, desenvolvido como Trabalho de Conclusão de Curso. O BodIA monta um plano individual de dieta e treino a partir do perfil do usuário e acompanha a execução diária de refeições, hidratação, treinos e peso.

O diferencial do projeto é a **arquitetura híbrida de geração do plano**: todos os números (gasto energético, metas calóricas, macronutrientes, volume de treino, porções em gramas) são calculados por um motor determinístico com base na literatura científica, enquanto o modelo de linguagem atua apenas na escolha de itens de catálogos fechados. Com isso, o sistema evita os problemas típicos de planos gerados apenas por IA: alucinação, erro aritmético e falta de reprodutibilidade.

---

## Sumário

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Geração do plano](#geração-do-plano)
- [Tecnologias](#tecnologias)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como executar](#como-executar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [API](#api)
- [Testes e qualidade](#testes-e-qualidade)
- [Implantação contínua](#implantação-contínua)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Limitações e trabalhos futuros](#limitações-e-trabalhos-futuros)

---

## Visão geral

O projeto é composto por dois módulos independentes:

| Módulo | Descrição |
|---|---|
| [`backend/`](backend) | API REST em TypeScript, responsável pelo motor de cálculo, integração com o modelo de linguagem, persistência e autenticação |
| [`mobile/`](mobile) | Aplicativo em React Native (Expo), responsável pelo onboarding, visualização do plano e registro das atividades diárias |

```
┌──────────────────────┐        HTTPS / JWT        ┌──────────────────────────────┐
│   App mobile (Expo)  │ ────────────────────────▶ │  API (Express + TypeScript)  │
│                      │ ◀──────────────────────── │                              │
│  Onboarding          │                           │  Motor determinístico        │
│  Plano / Dieta       │                           │  Gerador com LLM             │
│  Treino / Hidratação │                           │  Validadores                 │
│  Perfil / Peso       │                           │  Prisma ──▶ PostgreSQL       │
└──────────────────────┘                           └──────────────┬───────────────┘
                                                                  │
                                                                  ▼
                                                   Provedor de LLM (compatível com
                                                   OpenAI Chat Completions)
```

---

## Funcionalidades

### Cadastro e onboarding
- Fluxo guiado em etapas: dados pessoais, medidas, nível de atividade, experiência com treino, objetivo, disponibilidade semanal, número de refeições e restrições alimentares e físicas.
- Revisão do plano gerado antes da criação da conta, com indicação do desvio entre o cardápio e as metas calculadas.
- Aceite de termos de uso e política de privacidade.

### Plano alimentar
- Cálculo de TMB (Mifflin-St Jeor), gasto energético total, meta calórica por objetivo e distribuição de macronutrientes conforme os *Position Stands* da ISSN.
- Cardápio de 3 a 6 refeições diárias, com alimentos da Tabela Brasileira de Composição de Alimentos (TACO) e respeito ao padrão alimentar brasileiro.
- Porções calculadas por um solver numérico, nunca pelo modelo de linguagem.
- Marcação de refeições consumidas e acompanhamento de calorias e macros do dia.

### Plano de treino
- Divisão semanal (split) definida pela disponibilidade do usuário, com volume por grupo muscular calculado pelo motor.
- Seleção de exercícios compatível com o nível de experiência e com as restrições físicas informadas.
- Sessão de treino com cronômetro, registro de séries (carga e repetições) e temporizador de descanso.
- Histórico de treinos e registro de carga por exercício.

### Acompanhamento
- Registro de hidratação com meta diária calculada pelo peso e nível de atividade.
- Registro de peso com recálculo automático das metas.
- Edição de perfil e regeneração do plano, com entrada em vigor no dia seguinte quando o dia corrente já possui registros.

### Conta
- Autenticação por JWT, troca de senha e redefinição por e-mail.
- Exclusão permanente da conta e de todos os dados associados, em conformidade com a LGPD.

---

## Arquitetura

### Backend

A API segue uma arquitetura em camadas com injeção de dependência manual por construtor, sem contêiner de IoC:

```
Route ──▶ Controller ──▶ Service ──▶ Repository ──▶ PrismaClient
```

- **Routes** compõem as dependências e registram os endpoints.
- **Controllers** fazem apenas a tradução entre HTTP e serviço.
- **Services** concentram a regra de negócio, um por domínio: `engine`, `auth`, `user`, `plan`, `ai`, `refeicao`, `hidratacao` e `treino`.
- **Repositories** são a única camada que acessa o banco de dados.

Responsabilidades que não são ponto de entrada de domínio ficam em colaboradores dedicados: `generators/` (montagem do plano), `prompts/` (construção dos prompts e filtragem dos catálogos), `mappers/` (conversão entre formato interno e contrato da API), `emails/` e `paginas/`. Erros de domínio são lançados como classes próprias e convertidos em códigos HTTP por um tratador global.

### Mobile

- Navegação com React Navigation: pilha nativa para autenticação e onboarding, abas inferiores para o aplicativo principal (Início, Treino, Dieta e Perfil).
- Estado global com Context API (`OnboardingContext` e `AppContext`), sem bibliotecas de estado externas.
- Cliente HTTP único (axios) com interceptadores para injeção do token e encerramento de sessão expirada.
- Interface construída inteiramente com componentes próprios e ícones em SVG, a partir de um design system com tokens de cor e tipografia centralizados.
- Atualização otimista para ações frequentes (água e refeições), com reversão automática em caso de falha.

---

## Geração do plano

```
                                       ┌─ seleção de alimentos (LLM) ─▶ solver de porções ─┐
motor determinístico ─▶ filtro de ─────┤                                                   ├─▶ validadores
   (metas e volume)      restrições    └─ montagem do treino (LLM) ────────────────────────┘
                                              (executadas em paralelo)
```

1. **Motor determinístico** (`engine.service`): calcula metas calóricas, macronutrientes por refeição, meta de hidratação, divisão de treino e volume semanal por grupo muscular. Aplica limites de segurança na entrada (valores implausíveis) e na saída (pisos calóricos e teto de proteína).
2. **Filtro de catálogo**: remove previamente, por código, os alimentos e exercícios incompatíveis com as restrições do usuário. A restrição não depende de o modelo obedecer a uma instrução.
3. **Seleção pelo LLM**: o modelo escolhe, por identificador, quais alimentos compõem cada refeição e quais exercícios compõem cada sessão. Ele não informa quantidades nem realiza cálculos.
4. **Solver de porções**: algoritmo de descida coordenada que determina as gramas de cada alimento para aproximar os quatro alvos da refeição (calorias, proteína, carboidrato e gordura), respeitando faixas de porção realistas e granularidade de servir.
5. **Validação e nova tentativa**: os validadores recalculam os macros a partir da TACO e conferem o volume de treino contra o orçamento. Refeições fora da tolerância são solicitadas novamente de forma isolada, e o melhor resultado de cada uma é mantido.

O provedor de LLM é configurável por variável de ambiente; qualquer serviço compatível com a API de Chat Completions da OpenAI pode ser utilizado. Para desenvolvimento, o modo `SIMULAR_IA` substitui o modelo por um plano fixo, sem custo e sem dependência de rede.

---

## Tecnologias

**Backend**
- Node.js, TypeScript (modo estrito)
- Express 4
- Prisma 6 com PostgreSQL 16
- JSON Web Token e bcrypt
- Helmet e express-rate-limit
- SDK `openai` (provedor configurável)
- Nodemailer (SMTP)
- Jest, ts-jest e Supertest

**Mobile**
- React Native com Expo
- React Navigation (native-stack e bottom-tabs)
- Axios
- AsyncStorage
- react-native-svg
- react-native-keyboard-controller e Reanimated
- Fontes Montserrat e Inter

**Infraestrutura**
- Docker Compose (banco local)
- AWS EC2 com Nginx e TLS
- PM2
- GitHub Actions
- EAS Build (geração do APK)

---

## Estrutura do repositório

```
.
├── backend/
│   ├── prisma/              # schema, migrations e seed
│   ├── scripts/             # importação da TACO, benchmark de modelos, deploy
│   ├── src/
│   │   ├── config/          # banco, IA, JWT, e-mail, segurança, fuso horário
│   │   ├── routes/          # composição de dependências e endpoints
│   │   ├── controllers/
│   │   ├── services/        # um serviço por domínio
│   │   ├── repositories/
│   │   ├── generators/      # geração do plano, solver e validadores
│   │   ├── prompts/         # prompts e filtro de catálogo
│   │   ├── mappers/
│   │   ├── data/            # catálogos e tabelas de política (TACO, exercícios, limites)
│   │   ├── middlewares/
│   │   ├── errors/
│   │   ├── emails/
│   │   ├── paginas/
│   │   └── types/
│   └── tests/               # espelha a estrutura de src/
│
└── mobile/
    ├── assets/
    └── src/
        ├── screens/         # uma tela por arquivo
        ├── components/      # componentes reutilizáveis
        ├── navigation/
        ├── contexts/
        ├── services/        # cliente HTTP e um módulo por recurso
        └── constants/       # tema, textos legais, opções de perfil
```

---

## Como executar

### Pré-requisitos

- Node.js 20 ou superior
- Docker e Docker Compose
- Aplicativo Expo Go no dispositivo móvel, ou um emulador Android/iOS

### Backend

```bash
cd backend
cp .env.example .env          # ajuste as variáveis conforme a seção abaixo
docker compose up -d          # PostgreSQL local na porta 5432
npm install
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed           # popula os catálogos de alimentos e exercícios
npm run dev                   # API em http://localhost:3333
```

Para produção:

```bash
npm run build
npm start
```

### Mobile

```bash
cd mobile
npm install
npm run start:local           # aponta para o backend da máquina local
# ou
npm run start:aws             # aponta para a API publicada (EXPO_PUBLIC_API_URL)
```

Em seguida, leia o QR Code com o Expo Go. Para gerar um APK instalável:

```bash
eas build -p android --profile preview
```

---

## Variáveis de ambiente

### Backend (`backend/.env`)

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | String de conexão do PostgreSQL |
| `PORT` | Porta HTTP da API (padrão `3333`) |
| `JWT_SECRET` | Chave de assinatura dos tokens |
| `JWT_EXPIRES_IN` | Validade do token (padrão `7d`) |
| `IA_API_KEY` | Chave do provedor de LLM |
| `IA_MODEL` | Modelo utilizado na geração |
| `IA_BASE_URL` | Endpoint do provedor; vazio utiliza a OpenAI |
| `SIMULAR_IA` | `true` retorna um plano fixo sem chamar o modelo |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Credenciais de envio de e-mail |
| `EMAIL_REMETENTE` | Endereço remetente dos e-mails |
| `URL_PUBLICA` | URL base usada nos links de redefinição de senha |
| `SIMULAR_EMAIL` | `true` imprime os e-mails no log em vez de enviá-los |

### Mobile (`mobile/.env`)

| Variável | Descrição |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL base da API. Se ausente, o app usa o IP da máquina que executa o Metro |

---

## API

Todas as rotas ficam sob o prefixo `/api`. Rotas autenticadas exigem o cabeçalho `Authorization: Bearer <token>`; o identificador do usuário é sempre extraído do token, nunca da URL ou do corpo da requisição.

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/onboarding` | Não | Gera o plano a partir do perfil, sem persistir |
| `POST` | `/cadastro` | Não | Cria a conta com o plano revisado e abre a sessão |
| `POST` | `/login` | Não | Autentica e retorna o token |
| `POST` | `/senha/esqueci` | Não | Envia o link de redefinição de senha |
| `POST` | `/senha/redefinir` | Não | Redefine a senha a partir do link |
| `PATCH` | `/senha` | Sim | Altera a senha e invalida sessões anteriores |
| `GET` | `/plano` | Sim | Retorna o plano em vigor |
| `POST` | `/plano/regenerar` | Sim | Gera um novo plano a partir do perfil salvo |
| `GET` / `PATCH` | `/perfil` | Sim | Consulta e edita o perfil |
| `GET` / `POST` | `/peso` | Sim | Histórico e registro de peso, com recálculo das metas |
| `GET` / `POST` | `/hidratacao` | Sim | Resumo do dia e registro de consumo de água |
| `DELETE` | `/hidratacao/:registroId` | Sim | Desfaz um registro de água |
| `GET` / `POST` | `/refeicao` | Sim | Resumo do dia e marcação de refeição consumida |
| `DELETE` | `/refeicao/:refeicaoId` | Sim | Desmarca uma refeição |
| `GET` / `POST` | `/treino` | Sim | Treinos da semana ou histórico; abertura de sessão |
| `POST` | `/treino/:registroTreinoId/concluir` | Sim | Conclui o treino e registra as séries |
| `DELETE` | `/conta` | Sim | Exclui a conta e todos os dados (exige senha) |

---

## Testes e qualidade

O backend possui uma suíte com cerca de 390 casos de teste em Jest, cobrindo serviços, geradores, solver, prompts, mappers, middlewares e tabelas de dados. Um teste de fumaça com Supertest exercita a aplicação completa, verificando o registro de todas as rotas e a exigência de autenticação.

```bash
cd backend
npm test                  # suíte completa
npm run test:cobertura    # cobertura do núcleo determinístico
```

A cobertura do núcleo determinístico (motor de cálculo, solver de porções e tabelas de política) é de **97% de statements e 90% de branches**, acima da meta de 80% definida nos requisitos.

Os testes não dependem de banco de dados nem de rede: repositórios e o serviço de IA são substituídos por implementações falsas.

---

## Implantação contínua

O backend possui um workflow do GitHub Actions (`backend/.github/workflows/deploy.yml`), originalmente executado a cada push na branch `master` do repositório da API, em duas etapas:

1. **Teste**: instalação das dependências, geração do cliente Prisma, compilação TypeScript e execução da suíte de testes.
2. **Deploy** (somente se a etapa anterior passar): conexão SSH com a instância EC2 e execução do roteiro versionado `scripts/deploy.sh`, que atualiza o código, compila, aplica as migrations pendentes e recarrega o processo no PM2.

O roteiro interrompe a publicação em qualquer falha, de modo que uma migration malsucedida mantém a versão anterior em execução. A chave pública do servidor é fixada no workflow, e o endpoint `GET /` informa o commit em execução para conferência após cada deploy.

---

## Segurança e privacidade

- Senhas armazenadas com bcrypt; tokens de redefinição armazenados apenas como hash SHA-256, com validade de 30 minutos e uso único.
- Troca ou redefinição de senha invalida todos os tokens emitidos anteriormente.
- Limite de requisições por IP, com regras mais restritivas para autenticação e recuperação de senha.
- Cabeçalhos de segurança com Helmet e comunicação via HTTPS em produção.
- Respostas de login e recuperação de senha não revelam se um e-mail está cadastrado.
- Exclusão completa dos dados do usuário mediante confirmação de senha, conforme a LGPD.
- O aplicativo exibe aviso legal informando que o plano não substitui o acompanhamento de profissionais de saúde.

---

## Limitações e trabalhos futuros

- Busca livre de alimentos, notificações e uso offline não foram implementados.
- A divisão semanal de treino ainda não considera o nível de experiência, apenas a disponibilidade.
- O recorte do dia utiliza o fuso horário de Brasília para todos os usuários.
- O logout descarta o token no cliente, mas não o revoga no servidor.
- Algumas constantes do motor ainda carecem de fundamentação bibliográfica específica e estão sinalizadas no código.
