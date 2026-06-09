# LMS — Web

Frontend de uma plataforma de cursos e matrículas, desenvolvida como projeto full-stack de portfólio.

---

## Sumário

- [O que é o projeto?](#o-que-é-isso)
- [Demonstração](#demonstração)
- [Tecnologias](#tecnologias)
- [Estrutura do projeto](#estrutura-do-projeto)
- [O que você pode fazer aqui](#o-que-você-pode-fazer-aqui)
- [Antes de rodar](#antes-de-rodar)
- [Rodando localmente (sem Docker)](#rodando-localmente-sem-docker)
- [Rodando com Docker Compose](#rodando-com-docker-compose)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Makefile](#makefile)
- [Docker Hub](#docker-hub)
- [Como a API é consumida](#como-a-api-é-consumida)
- [Decisões que tomei no caminho](#decisões-que-tomei-no-caminho)
- [Observações finais](#observações-finais)

---

## O que é o projeto?

Uma SPA em React que consome a [dot-lms-api](../dot-lms-api) e deixa o usuário fazer três coisas:

| Tela | O que faz |
|---|---|
| **Cursos** | Navega pelo catálogo de cursos, filtra por tema e se matricula em uma turma |
| **Cadastro** | Cria uma conta nova com nome e e-mail |
| **Minhas Matrículas** | Busca um usuário e vê todos os cursos em que está matriculado |

---

## Demonstração

![Home](/public/image.png)

![Página de Cadastro](/public/image-1.png)

![Matrículas](/public/image-2.png)
---

## Tecnologias

| O quê | Por quê |
|---|---|
| [React 19](https://react.dev) + [TypeScript 6](https://www.typescriptlang.org) | Base da aplicação |
| [Vite 8](https://vite.dev) | Build rápido e DX agradável |
| CSS Modules + variáveis CSS globais | Escopo por componente sem perder consistência visual |
| [TanStack Query v5](https://tanstack.com/query) | Cache e estados de fetch sem boilerplate |
| [Zod v4](https://zod.dev) | Validação de formulários com tipagem integrada |
| [serve](https://github.com/vercel/serve) | Servidor estático leve para produção (via `node:24-alpine`) |
| Docker + Docker Compose | Containerização e orquestração da stack completa |

---

## Estrutura do projeto

Cada componente e página tem sua própria pasta — o `.tsx` e o `.module.css` ficam juntos, sem arquivos espalhados soltos.

```
dot-lms-web/
├── public/
│   └── dot-logo.svg
├── src/
│   ├── api/
│   │   └── index.ts                      # Cliente HTTP tipado
│   ├── assets/
│   │   └── hero.png
│   ├── components/
│   │   ├── CourseCard/
│   │   │   ├── CourseCard.tsx
│   │   │   └── CourseCard.module.css
│   │   ├── CourseFilters/
│   │   │   ├── CourseFilters.tsx
│   │   │   └── CourseFilters.module.css
│   │   ├── EnrollModal/
│   │   │   ├── EnrollModal.tsx
│   │   │   └── EnrollModal.module.css
│   │   ├── Header/
│   │   │   ├── Header.tsx
│   │   │   └── Header.module.css
│   │   ├── StateMessage/
│   │   │   └── StateMessage.tsx          # Estados de loading, erro e vazio
│   │   ├── TopicBadge/
│   │   │   ├── TopicBadge.tsx
│   │   │   └── TopicBadge.module.css
│   │   └── UserSearch/
│   │       ├── UserSearch.tsx            # Autocomplete de usuário
│   │       └── UserSearch.module.css
│   ├── hooks/
│   │   └── useLocalUsers.ts             # Hook legado — não utilizado
│   ├── icons/
│   │   └── index.tsx                    # Ícones SVG como componentes React
│   ├── pages/
│   │   ├── CoursesPage/
│   │   │   ├── CoursesPage.tsx
│   │   │   └── CoursesPage.module.css
│   │   ├── EnrollmentsPage/
│   │   │   ├── EnrollmentsPage.tsx
│   │   │   └── EnrollmentsPage.module.css
│   │   └── RegisterPage/
│   │       ├── RegisterPage.tsx
│   │       └── RegisterPage.module.css
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   └── format.ts                    # Utilitários de formatação (datas)
│   ├── App.tsx                          # Controla qual página está visível
│   ├── App.css
│   ├── index.css                        # Reset, tokens e classes utilitárias globais
│   └── main.tsx
├── Dockerfile
├── Makefile
├── compose.yaml
└── package.json
```

---

## O que você pode fazer aqui

### Explorar cursos

A página inicial carrega o catálogo completo da API. Dá pra buscar por título enquanto digita ou filtrar por tema (Inovação, Tecnologia, Marketing, Empreendedorismo, Agro) e os dois filtros funcionam juntos. Cada card mostra as turmas disponíveis com período, vagas e status.

### Se matricular

Ao clicar em **Matricular-se**, um modal abre pedindo o e-mail cadastrado. O sistema busca esse e-mail na lista de usuários carregada da API, mostra o nome do usuário para confirmar e, se tudo certo, envia a matrícula para a API. Erros como "já matriculado" aparecem ali mesmo, sem fechar o modal.

Vale saber: o botão só aparece em turmas com status `disponivel` (valor vindo da API) e dentro do período válido. Turmas encerradas ou fora do prazo mostram apenas uma mensagem discreta no lugar.

### Criar uma conta

Formulário simples de nome e e-mail. O Zod valida antes de qualquer requisição sair, então erros comuns como campo vazio ou e-mail malformado são pegos no cliente mesmo. Se a API recusar por e-mail duplicado, o erro aparece logo abaixo do formulário.

### Ver suas matrículas

Um autocomplete busca os usuários cadastrados na API pelo nome ou e-mail enquanto você digita. Ao selecionar alguém, os cursos matriculados aparecem com todas as informações: título do curso, turma, período e data de matrícula.

---

## Antes de rodar

Você vai precisar de:

- **Docker e Docker Compose** — para rodar tudo de uma vez (recomendado)
- **Node.js 22+** e **npm 10+** — só se quiser rodar sem Docker

---

## Rodando localmente (sem Docker)

**1. Instale as dependências**

```bash
npm install
```

**2. Aponte para a API**

Por padrão já aponta para `http://localhost:3000`, que é onde a API sobe localmente. Se precisar mudar, crie um `.env.local`:

```env
VITE_API_URL=http://localhost:3000
```

Vale saber: essa variável é embutida no bundle em tempo de build, então se você mudar o valor precisará reiniciar o `dev` ou rodar o build de novo.

**3. Suba o servidor de desenvolvimento**

```bash
npm run dev
```

Vai abrir em `http://localhost:5173` (ou similar, o Vite mostra o endereço exato no terminal).

**4. Gerando o build de produção**

```bash
npm run build    # bundle vai pra dist/
npm run preview  # serve o dist/ pra você testar antes de publicar
```

---

## Rodando com Docker Compose

O frontend e a API são stacks independentes. Suba a API primeiro, depois o frontend.

**1. Suba a API**

```bash
cd ../dot-lms-api
docker compose up -d
```

**2. Suba o frontend**

```bash
cd ../dot-lms-web
docker compose up -d --build

# ou com o Makefile:
make dev-up
```

Os serviços sobem em:

| O quê | Onde acessar |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:3000 |

**Derrubando:**

```bash
make dev-down
# ou
docker compose down
```

**Como funciona por baixo:**

O `compose.yaml` do frontend declara a rede `dot-lms-api_default` como externa. Isso conecta o container do frontend à mesma rede Docker criada pelo stack da API, sem precisar duplicar serviços.

```
Host :8080                    Host :3000
     │                              │
┌────▼────────────────────┐   ┌─────▼────────────────────┐
│  container: web          │   │  container: api           │
│  node:24-alpine          │   │  Node.js 24               │
│  serve -s /app/dist      │   │  :3000                    │
│                          │   │  volume: ./db             │
└──────────────────────────┘   └──────────────────────────┘
         └──────── dot-lms-api_default (rede Docker) ────────┘
```

O frontend é um bundle estático servido pelo `serve`. O browser fala diretamente com a API em `:3000`, sem proxy no meio.

---

## Variáveis de ambiente

| Variável | Padrão | O que faz |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | URL base da API, embutida no bundle em tempo de build |
| `WEB_IMAGE` | `gustavodntts/dot-lms-web:latest` | Imagem do frontend usada pelo `compose.yaml` padrão |

Como `VITE_API_URL` tem o prefixo `VITE_`, ela fica visível no bundle estático. Não coloque segredos nela.

---

## Makefile

Os comandos principais do projeto estão centralizados no `Makefile`. Use `make help` para listar todos:

```
make help
```

| Comando | Descrição |
|---|---|
| `make dev-up` | Sobe o container do frontend (requer a API rodando) |
| `make dev-down` | Derruba o container |
| `make push DOCKER_USER=<user>` | Build multi-arch e envia para o Docker Hub |
| `make push DOCKER_USER=<user> IMAGE_TAG=1.0.0` | Idem, com tag de versão específica |
| `make push DOCKER_USER=<user> VITE_API_URL=https://api.meudominio.com` | Idem, apontando para API em produção |

---

## Docker Hub

A imagem pública está disponível em: **[hub.docker.com/r/gustavodntts/dot-lms-web](https://hub.docker.com/r/gustavodntts/dot-lms-web)**

### Build multi-arch e push da imagem

A imagem suporta `linux/amd64` (servidores x86, cloud padrão) e `linux/arm64` (Apple Silicon, AWS Graviton). O build requer o `docker buildx`.

```bash
# Login no Docker Hub (apenas na primeira vez)
docker login

# Build e push (latest)
make push DOCKER_USER=<seu-usuario>

# Build e push com tag de versão
make push DOCKER_USER=<seu-usuario> IMAGE_TAG=1.0.0

# Build apontando para uma API em produção
make push DOCKER_USER=<seu-usuario> VITE_API_URL=https://api.meudominio.com
```

O Makefile cria o builder multi-plataforma automaticamente caso ele ainda não exista.

> **Atenção:** `VITE_API_URL` é embutida no bundle estático em tempo de build. A imagem publicada no Hub já carrega esse valor — não é possível sobrescrevê-lo via variável de ambiente em runtime.

### Rodar diretamente da imagem publicada

```bash
docker run -d \
  --name dot-lms-web \
  -p 8080:8080 \
  <seu-usuario>/dot-lms-web:latest
```

---

## Como a API é consumida

Toda a comunicação com o backend passa por [`src/api/index.ts`](src/api/index.ts). Os endpoints são:

### `GET /courses`

Traz o catálogo de cursos com as turmas de cada um.

```json
[
  {
    "id": 1,
    "title": "Marketing Digital",
    "topic": "marketing",
    "classes": [
      {
        "id": 10,
        "title": "Turma Janeiro/2025",
        "status": "disponivel",
        "start_date": "2025-01-10",
        "end_date": "2025-03-10",
        "vacancies": 30
      }
    ]
  }
]
```

### `GET /users`

Lista todos os usuários cadastrados. Usado pela tela de **Minhas Matrículas** para popular o autocomplete.

```json
[
  { "id": 1, "name": "Ana Silva", "email": "ana@exemplo.com", "created_at": "..." }
]
```

### `POST /users`

Cria uma conta nova.

```json
// body
{ "name": "João Silva", "email": "joao@email.com" }

// resposta 201
{ "id": 1, "name": "João Silva", "email": "joao@email.com", "created_at": "..." }
```

Retorna `409` se o e-mail já existir.

### `GET /users/:id/courses`

Lista os cursos em que o usuário está matriculado.

```json
[
  {
    "id": 1,
    "title": "Marketing Digital",
    "class_id": 10,
    "class_title": "Turma Janeiro/2025",
    "start_date": "2025-01-10",
    "end_date": "2025-03-10",
    "status": "disponivel",
    "enrolled_at": "2025-01-15T10:00:00.000Z"
  }
]
```

### `POST /enrollments`

Matricula um usuário em uma turma.

```json
// body
{ "userId": 1, "classId": 10 }

// resposta 201
{ "id": 1, "user_id": 1, "class_id": 10, "enrolled_at": "..." }
```

Retorna `404` se a turma não existir, e `409` se estiver encerrada, fora do período, ou o usuário já estiver matriculado naquele curso.

---

## Decisões que tomei no caminho

**Sem React Router.** Com três telas e sem necessidade de URL por rota, um `useState<Page>` no `App.tsx` resolve com zero dependências a mais. Simples e fácil de acompanhar.

**Usuários via API, sem localStorage.** A lista de usuários é carregada uma única vez do `GET /users` pelo `App.tsx` e fica em cache no TanStack Query. O `findByEmail` usado no modal de matrícula é derivado diretamente dessa lista, então funciona em qualquer ambiente ou dispositivo sem depender de dados locais. Quando uma conta é criada, o cache é invalidado e a lista é recarregada automaticamente.

**Filtragem no cliente.** A busca por título e o filtro por tema rodam sobre a lista já em memória via `useMemo`. Mandar uma requisição a cada tecla seria agressivo para a experiência, e o cache do TanStack Query já segura os dados por um minuto, então fica rápido e sem custo de rede.

**Validação em duas camadas.** O Zod valida os formulários antes de qualquer requisição sair, mas os erros da API (e-mail duplicado, matrícula duplicada etc.) também são capturados e exibidos inline. O usuário nunca fica sem feedback.

**Botão de matrícula condicional.** O "Matricular-se" só aparece quando a turma está com status `disponivel` (valor da API) e a data atual está dentro do período. A API valida isso também, mas esconder o botão evita uma viagem de rede desnecessária e deixa a interface mais clara.

**Ícones como componentes.** Em vez de importar uma biblioteca inteira de ícones, os SVGs usados (Heroicons outline) foram encapsulados como componentes React em `src/icons/index.tsx`. Aceitam `size` e qualquer prop de `<svg>`, e é fácil adicionar novos conforme o projeto cresce.

**Stacks separadas no Compose.** O frontend não gerencia a API — cada projeto tem seu próprio `compose.yaml`. O `compose.yaml` do web declara a rede `dot-lms-api_default` como externa e se conecta a ela. Isso mantém os repositórios independentes e evita duplicação de configuração.

---

## Observações finais

- O banco SQLite da API persiste na pasta `./db/` do repositório `dot-lms-api` via volume Docker. Os dados sobrevivem a reinicializações.
- Não há autenticação. O sistema confia no e-mail informado pelo usuário no modal, o que funciona bem para o escopo do projeto.
- Não há testes automatizados nessa versão. A cobertura de erros é feita por validação com Zod e pelos feedbacks da API exibidos na UI.
