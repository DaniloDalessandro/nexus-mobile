# API Documentation — NexusIA / Quizzical Brain Builder
> Documentação completa para agente consumir a API REST do backend Django via app **React Native + Expo**.

---

## Sumario

1. [Visao Geral](#1-visao-geral)
2. [Configuracao do Ambiente Mobile](#2-configuracao-do-ambiente-mobile)
3. [Autenticacao](#3-autenticacao)
4. [Contas e Perfil](#4-contas-e-perfil)
5. [Simulados (Quizzes)](#5-simulados-quizzes)
6. [Banco de Questoes](#6-banco-de-questoes)
7. [Participacao (Jogar Simulado)](#7-participacao-jogar-simulado)
8. [Catalogo](#8-catalogo)
9. [Convites](#9-convites)
10. [Notificacoes](#10-notificacoes)
11. [Meus Simulados (Atalhos)](#11-meus-simulados-atalhos)
12. [Feedback Inteligente com IA](#12-feedback-inteligente-com-ia)
13. [Administracao de Usuarios](#13-administracao-de-usuarios)
14. [Avisos Globais (Notices)](#14-avisos-globais-notices)
15. [Schemas de Dados](#15-schemas-de-dados)
16. [Erros e Codigos HTTP](#16-erros-e-codigos-http)

---

## 1. Visao Geral

| Item | Valor |
|------|-------|
| Base URL (dev) | `http://localhost:8000/api` |
| Base URL (prod) | Definida pela variavel de ambiente do app |
| Content-Type | `application/json` |
| Autenticacao | JWT via header `Authorization: Bearer <access_token>` |
| Fuso horario | `America/Sao_Paulo` |
| Idioma da API | Portugues (mensagens de erro em PT-BR) |

### Documentacao interativa

| Interface | URL |
|-----------|-----|
| Swagger UI | `http://localhost:8000/api/docs/` |
| ReDoc | `http://localhost:8000/api/redoc/` |
| Schema OpenAPI (JSON) | `http://localhost:8000/api/schema/` |

---

## 2. Configuracao do Ambiente Mobile

### Dependencias recomendadas

```bash
npx expo install expo-secure-store
npm install axios
# ou
npm install @tanstack/react-query axios
```

### Cliente HTTP base (axios)

```typescript
// src/lib/api.ts
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Injeta o access token em toda requisicao
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Renova o token automaticamente quando recebe 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = await SecureStore.getItemAsync('refresh_token');
        const { data } = await axios.post(`${API_URL}/accounts/token/refresh/`, { refresh });
        await SecureStore.setItemAsync('access_token', data.access);
        await SecureStore.setItemAsync('refresh_token', data.refresh);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
        // Redirecionar para login
      }
    }
    return Promise.reject(error);
  }
);
```

### Armazenamento de tokens

```typescript
// Salvar apos login/registro
await SecureStore.setItemAsync('access_token', data.access_token_value);
await SecureStore.setItemAsync('refresh_token', data.refresh_token_value);

// Limpar no logout
await SecureStore.deleteItemAsync('access_token');
await SecureStore.deleteItemAsync('refresh_token');
```

> **IMPORTANTE — Autenticacao:** O backend usa `CookieJWTAuthentication` que le o token do cookie HttpOnly primeiro, mas cai para o header padrao `Authorization: Bearer <token>` se o cookie nao existir. No mobile, use sempre o **header Authorization**. Os tokens JWT sao retornados no body da resposta de login/registro (veja secao 3).

### Duracao dos tokens

| Token | Duracao padrao |
|-------|----------------|
| `access_token` | 60 minutos |
| `refresh_token` | 30 dias |

---

## 3. Autenticacao

### 3.1 Registro

```
POST /api/accounts/register/
```

**Permissao:** Publico (sem autenticacao)
**Throttle:** 5 requisicoes/minuto

**Body:**
```json
{
  "first_name": "Joao",
  "last_name": "Silva",
  "cpf": "12345678901",
  "email": "joao@email.com",
  "phone": "11999998888",
  "password": "minhasenha123",
  "birth_date": "1990-05-20",
  "state": "SP",
  "city": "Sao Paulo",
  "education_level": "graduacao",
  "avatar_url": "https://...",
  "is_mesario": false,
  "is_jurado": false,
  "is_military": false,
  "pcd": false,
  "raca_cor": "nao_informado",
  "academic_formations": [],
  "certifications": [],
  "languages": [],
  "professional": {}
}
```

**Campos obrigatorios:** `first_name`, `last_name`, `cpf`, `email`, `phone`, `password`

**Validacoes:**
- `cpf`: 11 digitos numericos, sem repeticao uniforme
- `phone`: 10 ou 11 digitos
- `email`: deve ser unico
- `password`: minimo 6 caracteres
- `avatar_url`: deve ser da galeria oficial (ver `/api/accounts/avatars/`)

**Response 201:**
```json
{
  "id": "uuid",
  "email": "joao@email.com",
  "profile": { ... },
  "roles": ["participant"]
}
```

> Os tokens JWT sao definidos como cookies HttpOnly no response. No mobile, extraia-os do body da resposta de `/api/accounts/token/refresh/` ou implemente logica de refresh como mostrado na secao 2. Para obter os tokens em formato Bearer, faca login logo apos o registro.

---

### 3.2 Login

```
POST /api/accounts/login/
```

**Permissao:** Publico
**Throttle:** 10 requisicoes/minuto

**Body:**
```json
{
  "email": "joao@email.com",
  "password": "minhasenha123"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "email": "joao@email.com",
  "profile": {
    "id": "uuid",
    "first_name": "Joao",
    "last_name": "Silva",
    "full_name": "Joao Silva",
    "cpf": "12345678901",
    "phone": "11999998888",
    "avatar_url": "https://...",
    "birth_date": "1990-05-20",
    "city": "Sao Paulo",
    "state": "SP",
    "is_mesario": false,
    "is_jurado": false,
    "is_military": false,
    "pcd": false,
    "raca_cor": "nao_informado",
    "education_level": "graduacao",
    "academic_formations": [],
    "certifications": [],
    "languages": [],
    "professional_profile": null,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  },
  "roles": ["participant"]
}
```

> **Roles possiveis:** `"admin"`, `"creator"`, `"participant"`
> Os tokens sao definidos como cookies HttpOnly. Para mobile, use a estrategia de renovacao da secao 2 com o endpoint `/api/accounts/token/refresh/`.

**Erros:**
- `400`: Email ou senha invalidos / campos em branco
- `403`: Usuario desativado

---

### 3.3 Logout

```
POST /api/accounts/logout/
```

**Permissao:** Autenticado
**Body:** `{}` (vazio)

**Response 200:**
```json
{ "detail": "Logout realizado." }
```

---

### 3.4 Renovar Token (Refresh)

```
POST /api/accounts/token/refresh/
```

**Permissao:** Publico

**Body:**
```json
{ "refresh": "<refresh_token>" }
```

**Response 200:**
```json
{
  "access": "<novo_access_token>",
  "refresh": "<novo_refresh_token>",
  "detail": "Token renovado."
}
```

> Use este endpoint para implementar renovacao automatica de token.

---

### 3.5 Dados do Usuario Autenticado

```
GET /api/accounts/me/
```

**Permissao:** Autenticado

**Response 200:** Mesmo schema do login (id, email, profile, roles).

---

### 3.6 Recuperacao de Senha

**Solicitar reset:**
```
POST /api/accounts/forgot-password/
```
**Body:** `{ "email": "joao@email.com" }`
**Response 200:** `{ "detail": "Se o e-mail existir, voce recebera as instrucoes em breve." }`
*Sempre retorna 200 para nao revelar se o email existe.*

**Redefinir senha:**
```
POST /api/accounts/reset-password/
```
**Body:** `{ "token": "<token_do_email>", "password": "novasenha123" }`
**Response 200:** `{ "detail": "Senha redefinida com sucesso." }`

---

### 3.7 Google OAuth

**Redirecionar para Google (web flow):**
```
GET /api/accounts/auth/google/
```

**Callback (web flow):**
```
GET /api/accounts/auth/google/callback/?code=...&state=...
```

**Login com credencial Google (mobile/one-tap):**
```
POST /api/accounts/auth/google/credential/
```
**Body:** `{ "credential": "<google_id_token>" }`
**Response 200:** Mesmo schema do login.

---

## 4. Contas e Perfil

### 4.1 Atualizar Perfil

```
PATCH /api/accounts/profile/
```

**Permissao:** Autenticado
**Body (todos opcionais):**
```json
{
  "first_name": "Joao",
  "last_name": "Silva",
  "phone": "11999998888",
  "avatar_url": "https://...",
  "birth_date": "1990-05-20",
  "city": "Sao Paulo",
  "state": "SP",
  "is_mesario": false,
  "is_jurado": false,
  "is_military": false,
  "pcd": false,
  "raca_cor": "branco",
  "education_level": "graduacao"
}
```

**Opcoes de `raca_cor`:** `nao_informado`, `branco`, `preto`, `pardo`, `amarelo`, `indigena`
**Opcoes de `education_level`:** `ensino_medio`, `tecnico`, `certificacao`, `graduacao`, `especializacao`, `mestrado`, `doutorado`

---

### 4.2 Avatares

```
GET /api/accounts/avatars/
```

**Permissao:** Publico

**Response 200:**
```json
{
  "categories": {
    "categoria1": {
      "label": "Nome da Categoria",
      "avatars": [
        { "url": "https://...", "category": "categoria1", "name": "avatar_1" }
      ]
    }
  }
}
```

---

### 4.3 Formacao Academica

```
GET    /api/accounts/me/academic/
POST   /api/accounts/me/academic/
GET    /api/accounts/me/academic/{id}/
PATCH  /api/accounts/me/academic/{id}/
DELETE /api/accounts/me/academic/{id}/
```

**Permissao:** Autenticado

**Body POST/PATCH:**
```json
{
  "level": "graduacao",
  "course_name": "Direito",
  "knowledge_area": "Ciencias Juridicas",
  "institution": "USP",
  "city": "Sao Paulo",
  "country": "Brasil",
  "start_date": "2018-01-01",
  "end_date": "2022-12-31",
  "status": "concluido",
  "modality": "presencial",
  "workload": 3600,
  "order": 0
}
```

**Opcoes de `level`:** `ensino_medio`, `tecnico`, `certificacao`, `graduacao`, `especializacao`, `mestrado`, `doutorado`
**Opcoes de `status`:** `em_andamento`, `concluido`, `trancado`, `abandonado`
**Opcoes de `modality`:** `presencial`, `semipresencial`, `ead`

---

### 4.4 Certificacoes

```
GET    /api/accounts/me/certifications/
POST   /api/accounts/me/certifications/
PATCH  /api/accounts/me/certifications/{id}/
DELETE /api/accounts/me/certifications/{id}/
```

**Body POST/PATCH:**
```json
{
  "name": "AWS Solutions Architect",
  "issuing_institution": "Amazon",
  "obtained_date": "2023-06-15",
  "expiry_date": "2026-06-15",
  "validation_url": "https://...",
  "certification_code": "ABC123",
  "is_active": true
}
```

---

### 4.5 Idiomas

```
GET    /api/accounts/me/languages/
POST   /api/accounts/me/languages/
PATCH  /api/accounts/me/languages/{id}/
DELETE /api/accounts/me/languages/{id}/
```

**Body POST/PATCH:**
```json
{
  "language": "Ingles",
  "reading_level": "avancado",
  "writing_level": "intermediario",
  "speaking_level": "basico"
}
```

**Opcoes de nivel:** `basico`, `intermediario`, `avancado`, `fluente`, `nativo`

---

### 4.6 Perfil Profissional

```
GET   /api/accounts/me/professional/
POST  /api/accounts/me/professional/
PATCH /api/accounts/me/professional/
```

**Body POST/PATCH:**
```json
{
  "main_area": "Tecnologia da Informacao",
  "current_position": "Desenvolvedor Senior",
  "years_experience": 8,
  "specialization_area": "Backend"
}
```

---

### 4.7 Permissoes do Usuario

```
GET /api/accounts/permissions/
```

**Permissao:** Autenticado
Retorna permissoes RBAC do sistema.

---

## 5. Simulados (Quizzes)

### 5.1 Listar Simulados

```
GET /api/simulados/
```

**Permissao:** Publico (sem auth retorna apenas publicados e publicos)

**Comportamento por role:**
- Sem auth / participante: apenas `status=published` e `visibility=public`
- Creator: seus proprios simulados
- Admin: todos os simulados (incluindo inativos)

**Response 200:** Array de objetos `Quiz` (ver schema em secao 15).

---

### 5.2 Criar Simulado

```
POST /api/simulados/
```

**Permissao:** Autenticado

**Body:**
```json
{
  "title": "Simulado VUNESP 2024",
  "description": "Simulado para o cargo de Tecnico Administrativo",
  "nature": "uuid-da-natureza",
  "banca": "uuid-da-banca",
  "disciplines": [
    { "discipline_id": "uuid-da-disciplina", "question_count": 20 },
    { "discipline_id": "uuid-outra-disciplina", "question_count": 10 }
  ],
  "localities": [
    {
      "state_code": "SP",
      "state_name": "Sao Paulo",
      "city_name": "Sao Paulo",
      "immediate_vacancies": 10,
      "reserve_vacancies": 5
    }
  ],
  "tiebreak_criteria": ["maior_idade", "mesario"],
  "start_date": "2024-06-01T08:00:00Z",
  "end_date": "2024-06-30T23:59:00Z",
  "is_indeterminate": false,
  "time_limit_minutes": 120,
  "allowed_attempts": 1,
  "scoring_mode": "standard",
  "max_participants": null,
  "cargo": "Tecnico Administrativo",
  "orgao": "TRT-2",
  "edital": "001/2024",
  "visibility": "public"
}
```

**Campos obrigatorios:** `title`, `nature`, `banca`, `disciplines`, `start_date`
**`end_date` obrigatorio se `is_indeterminate=false`**

**Opcoes de `scoring_mode`:** `standard` (correto=1pt), `negative` (errado=-1pt)
**Opcoes de `visibility`:** `public`, `private`
**Opcoes de `tiebreak_criteria`:** `maior_idade`, `mesario`, `jurado`, `servico_militar`, `maior_titulacao`

**Response 201:** Objeto `Quiz` completo.

**Erros:**
- `400`: Questoes insuficientes por disciplina
- `409`: Simulado duplicado (mesmo cargo/orgao/localidade)

---

### 5.3 Detalhes do Simulado

```
GET /api/simulados/{quiz_id}/
```

**Permissao:** Publico (simulados publicos); Autenticado para privados (precisa de convite aceito)

**Response 200:** Objeto `Quiz` completo.

---

### 5.4 Atualizar Simulado

```
PATCH /api/simulados/{quiz_id}/
```

**Permissao:** Autenticado (criador ou admin)

**Body (todos opcionais):**
```json
{
  "title": "Novo titulo",
  "description": "Nova descricao",
  "status": "published",
  "visibility": "public",
  "is_active": true,
  "time_limit_minutes": 90,
  "allowed_attempts": 2,
  "scoring_mode": "negative",
  "max_participants": 100,
  "cargo": "Analista",
  "orgao": "MPF",
  "edital": "002/2024",
  "tiebreak_criteria": ["maior_titulacao"],
  "start_date": "2024-07-01T08:00:00Z",
  "end_date": "2024-07-31T23:59:00Z",
  "is_indeterminate": false
}
```

**Opcoes de `status`:** `draft`, `published`, `closed`

---

### 5.5 Deletar Simulado (Soft Delete)

```
DELETE /api/simulados/{quiz_id}/
```

**Permissao:** Autenticado (criador ou admin)
**Response 204:** Sem body.

---

### 5.6 Estatisticas Gerais

```
GET /api/simulados/stats/
```

**Permissao:** Autenticado

**Response 200:**
```json
{
  "total_quizzes": 42,
  "active_quizzes": 15,
  "active_participants": 238
}
```

---

### 5.7 Validar Disponibilidade de Questoes

```
POST /api/simulados/validate/
```

**Permissao:** Autenticado
Verifica se ha questoes suficientes antes de criar o simulado.

**Body:**
```json
{
  "nature": "uuid-da-natureza",
  "banca": "uuid-da-banca",
  "disciplines": [
    { "discipline_id": "uuid", "question_count": 20 }
  ]
}
```

**Response 200:**
```json
{
  "valid": true,
  "disciplines": [
    {
      "discipline_id": "uuid",
      "discipline": "Matematica",
      "available": 45,
      "required": 20,
      "ok": true
    }
  ]
}
```

---

### 5.8 Dados Open Graph (Publico)

```
GET /api/simulados/{quiz_id}/og/
```

**Permissao:** Publico (sem autenticacao)
Retorna dados minimos para preview de links.

**Response 200:**
```json
{
  "title": "Simulado VUNESP 2024",
  "description": "...",
  "question_count": 30,
  "nature_name": "Concurso Publico",
  "banca_name": "VUNESP",
  "banca_sigla": "VUNESP",
  "cargo": "Tecnico Administrativo"
}
```

---

### 5.9 Ranking do Simulado

```
GET /api/simulados/{quiz_id}/ranking/
```

**Permissao:** Autenticado (criador, admin, ou quem ja participou)

**Response 200:**
```json
{
  "quiz": {
    "id": "uuid",
    "title": "Simulado VUNESP 2024",
    "description": "...",
    "nature_name": "Concurso",
    "nature_color": "#3B82F6",
    "banca_name": "VUNESP",
    "banca_sigla": "VUNESP",
    "question_count": 30,
    "total_participants": 50,
    "completed_count": 45,
    "in_progress_count": 5,
    "start_date": "2024-06-01T08:00:00Z",
    "end_date": "2024-06-30T23:59:00Z",
    "is_indeterminate": false,
    "status": "published",
    "is_active": true,
    "cargo": "Tecnico Administrativo",
    "tiebreak_criteria": ["maior_idade"],
    "tiebreak_labels": ["Desempate por maior idade"],
    "immediate_vacancies": 10,
    "reserve_vacancies": 5
  },
  "ranking": [
    {
      "position": 1,
      "user_id": "uuid",
      "user_name": "Joao Silva",
      "email": null,
      "avatar_url": "https://...",
      "score": 28,
      "total_points": 30,
      "percentage": 93.3,
      "correct_count": 28,
      "wrong_count": 2,
      "unanswered_count": 0,
      "time_seconds": 3600,
      "status": "completed",
      "is_me": true,
      "tiebreak_applied": null,
      "completed_at": "2024-06-15T10:30:00Z"
    }
  ],
  "my_position": 1
}
```

> `email` so e visivel para admin/criador ou para o proprio usuario.
> Participantes `in_progress` aparecem no final com `position: null` e `status: "in_progress"`.

---

### 5.10 Meu Desempenho no Simulado

```
GET /api/simulados/{quiz_id}/meu-desempenho/
```

**Permissao:** Autenticado

**Response 200:**
```json
{
  "quiz": {
    "id": "uuid",
    "title": "Simulado VUNESP",
    "question_count": 30,
    "nature_name": "Concurso",
    "banca_name": "VUNESP",
    "disciplines": [
      { "name": "Matematica", "question_count": 15 }
    ]
  },
  "has_completed": true,
  "completed_count": 2,
  "participations": [
    {
      "id": "uuid",
      "attempt_number": 1,
      "score": 22,
      "total_points": 30,
      "percentage": 73.3,
      "correct_count": 22,
      "wrong_count": 5,
      "unanswered_count": 3,
      "time_seconds": 4500,
      "completed_at": "2024-06-10T15:00:00Z",
      "answers": [
        {
          "question_id": "uuid",
          "question_text": "Quanto e 2+2?",
          "discipline_name": "Matematica",
          "nature_name": "Concurso",
          "is_correct": true
        }
      ]
    }
  ]
}
```

---

## 6. Banco de Questoes

### 6.1 Listar Questoes

```
GET /api/simulados/questions/
```

**Permissao:** Autenticado
Admin ve todas as questoes. Outros usuarios veem apenas as proprias.

**Query params:**
| Param | Tipo | Descricao |
|-------|------|-----------|
| `search` | string | Busca por texto da questao |
| `nature` | uuid | Filtrar por nature_id |
| `discipline` | uuid | Filtrar por discipline_id |
| `banca` | uuid | Filtrar por banca_id |
| `tag` | uuid | Filtrar por tag_id |

**Response 200:** Array de `Question` (ver schema em secao 15).

---

### 6.2 Criar Questao

```
POST /api/simulados/questions/
```

**Permissao:** Admin apenas

**Body:**
```json
{
  "nature": "uuid-da-natureza",
  "discipline": "uuid-da-disciplina",
  "banca": "uuid-da-banca",
  "tags": ["uuid-tag-1", "uuid-tag-2"],
  "text": "Qual e a capital do Brasil?",
  "type": "multiple_choice",
  "is_active": true,
  "order_index": 0,
  "options": [
    { "text": "Brasilia", "is_correct": true, "order_index": 0 },
    { "text": "Sao Paulo", "is_correct": false, "order_index": 1 },
    { "text": "Rio de Janeiro", "is_correct": false, "order_index": 2 },
    { "text": "Salvador", "is_correct": false, "order_index": 3 }
  ]
}
```

**Tipos de questao (`type`):** `multiple_choice`, `true_false`
**Obrigatorio:** pelo menos 2 opcoes, pelo menos 1 correta.
**Nota:** `points` e sempre 1 (fixo pelo backend).

---

### 6.3 Detalhe, Atualizar e Deletar Questao

```
GET    /api/simulados/questions/{question_id}/
PATCH  /api/simulados/questions/{question_id}/
DELETE /api/simulados/questions/{question_id}/
```

**GET/PATCH — Permissao:** Autenticado (criador ou admin)
**DELETE — Permissao:** Admin apenas (soft delete)

**PATCH Body:** Mesmo campos do POST, todos opcionais. Se `options` enviado, substitui todas as opcoes.

---

## 7. Participacao (Jogar Simulado)

### Fluxo completo:

```
1. GET  /api/simulados/{quiz_id}/participate/       → tela de introducao
2. POST /api/simulados/{quiz_id}/participate/       → iniciar tentativa → recebe questions
3. POST /api/simulados/{quiz_id}/participate/{pid}/answer/  → responder cada questao
4. POST /api/simulados/{quiz_id}/participate/{pid}/finish/  → finalizar e ver resultado
5. GET  /api/simulados/{quiz_id}/participate/{pid}/gabarito/ → revisar gabarito
```

---

### 7.1 Tela de Introducao

```
GET /api/simulados/{quiz_id}/participate/
```

**Permissao:** Autenticado

**Response 200:**
```json
{
  "id": "uuid",
  "title": "Simulado VUNESP 2024",
  "description": "...",
  "nature_name": "Concurso Publico",
  "banca_name": "VUNESP",
  "banca_sigla": "VUNESP",
  "cargo": "Tecnico Administrativo",
  "orgao": "TRT-2",
  "edital": "001/2024",
  "question_count": 30,
  "time_limit_minutes": 120,
  "allowed_attempts": 1,
  "attempts_used": 0,
  "start_date": "2024-06-01T08:00:00Z",
  "end_date": "2024-06-30T23:59:00Z",
  "is_indeterminate": false,
  "status": "published",
  "is_active": true,
  "visibility": "public",
  "scoring_mode": "standard",
  "disciplines": [
    { "discipline_id": "uuid", "discipline_name": "Matematica", "question_count": 15 }
  ]
}
```

---

### 7.2 Iniciar Tentativa

```
POST /api/simulados/{quiz_id}/participate/
```

**Permissao:** Autenticado
**Body:** `{}` (vazio)

**Response 201:**
```json
{
  "participation_id": "uuid",
  "attempt_number": 1,
  "questions": [
    {
      "id": "uuid",
      "text": "Qual e a capital do Brasil?",
      "image": null,
      "type": "multiple_choice",
      "points": 1,
      "order_index": 0,
      "options": [
        { "id": "uuid", "text": "Brasilia", "order_index": 0 },
        { "id": "uuid", "text": "Sao Paulo", "order_index": 1 },
        { "id": "uuid", "text": "Rio de Janeiro", "order_index": 2 },
        { "id": "uuid", "text": "Salvador", "order_index": 3 }
      ],
      "banca_name": "VUNESP",
      "banca_sigla": "VUNESP"
    }
  ]
}
```

> **Atencao:** As opcoes retornadas aqui NAO tem o campo `is_correct` — isso e proposital para nao vazar a resposta correta durante a prova.

**Erros:**
- `403`: Quiz inativo / nao publicado / fora do periodo / limite de tentativas atingido / quiz privado sem convite

---

### 7.3 Responder Questao

```
POST /api/simulados/{quiz_id}/participate/{participation_id}/answer/
```

**Permissao:** Autenticado

**Body:**
```json
{
  "question_id": "uuid-da-questao",
  "option_id": "uuid-da-opcao-escolhida"
}
```

> Para deixar em branco, envie apenas `question_id` sem `option_id`.

**Response 200:**
```json
{
  "is_correct": true,
  "points": 1
}
```

> Pode ser chamado multiplas vezes para a mesma questao (sobrescreve a resposta anterior).

---

### 7.4 Finalizar Tentativa

```
POST /api/simulados/{quiz_id}/participate/{participation_id}/finish/
```

**Permissao:** Autenticado
**Body:** `{}` (vazio)

**Response 200:**
```json
{
  "score": 22,
  "total_points": 30,
  "correct_count": 22,
  "wrong_count": 5,
  "unanswered_count": 3,
  "scoring_mode": "standard",
  "scoring_rule": {
    "name": "Padrao",
    "correct_points": 1.0,
    "wrong_points": 0.0,
    "blank_points": 0.0
  },
  "total_questions": 30,
  "percentage": 73.3,
  "time_used_seconds": 4500,
  "answers": [
    {
      "question_id": "uuid",
      "question_text": "Qual e a capital do Brasil?",
      "question_order": 1,
      "selected_option_id": "uuid",
      "selected_option_text": "Brasilia",
      "correct_option_id": "uuid",
      "correct_option_text": "Brasilia",
      "is_correct": true,
      "answered": true
    }
  ]
}
```

---

### 7.5 Gabarito / Revisao

```
GET /api/simulados/{quiz_id}/participate/{participation_id}/gabarito/
```

**Permissao:** Autenticado (somente o proprio usuario)

**Response 200:**
```json
{
  "participation_id": "uuid",
  "quiz_id": "uuid",
  "quiz_title": "Simulado VUNESP 2024",
  "attempt_number": 1,
  "started_at": "2024-06-15T08:00:00Z",
  "finished_at": "2024-06-15T09:15:00Z",
  "score": 22,
  "total_points": 30,
  "correct_count": 22,
  "wrong_count": 5,
  "unanswered_count": 3,
  "total_questions": 30,
  "percentage": 73.3,
  "time_used_seconds": 4500,
  "scoring_rule": {
    "name": "Padrao",
    "correct_points": 1.0,
    "wrong_points": 0.0,
    "blank_points": 0.0
  },
  "answers": [
    {
      "question_id": "uuid",
      "question_text": "Qual e a capital do Brasil?",
      "question_image": null,
      "question_order": 1,
      "discipline_name": "Geografia",
      "selected_option_id": "uuid",
      "selected_option_text": "Brasilia",
      "correct_option_id": "uuid",
      "correct_option_text": "Brasilia",
      "is_correct": true,
      "answered": true,
      "all_options": [
        { "id": "uuid", "text": "Brasilia", "is_correct": true },
        { "id": "uuid", "text": "Sao Paulo", "is_correct": false }
      ]
    }
  ]
}
```

---

## 8. Catalogo

### 8.1 Disciplinas

```
GET    /api/simulados/catalog/disciplines/
POST   /api/simulados/catalog/disciplines/         (admin)
GET    /api/simulados/catalog/disciplines/{id}/
PATCH  /api/simulados/catalog/disciplines/{id}/    (admin)
DELETE /api/simulados/catalog/disciplines/{id}/    (admin, soft delete)
```

**GET query params:**
- `?all=1` — Admin: retorna inclusive inativas

**POST/PATCH Body:**
```json
{ "name": "Matematica", "is_active": true }
```

**Response schema (GET):**
```json
{
  "id": "uuid",
  "name": "Matematica",
  "slug": "matematica",
  "is_active": true,
  "question_count": 120,
  "created_at": "...",
  "updated_at": "...",
  "deleted_at": null,
  "is_deleted": false,
  "created_by_name": "Admin",
  "updated_by_name": "Admin"
}
```

---

### 8.2 Tipos/Naturezas (NaturezaSimulado)

```
GET    /api/simulados/catalog/natures/
POST   /api/simulados/catalog/natures/         (admin)
GET    /api/simulados/catalog/natures/{id}/
PATCH  /api/simulados/catalog/natures/{id}/    (admin)
DELETE /api/simulados/catalog/natures/{id}/    (admin, soft delete)
```

**GET query params:** `?all=1` para admin ver inativas

**POST/PATCH Body:**
```json
{ "name": "Concurso Publico", "color": "#3B82F6", "is_active": true }
```

**Response schema:**
```json
{
  "id": "uuid",
  "name": "Concurso Publico",
  "color": "#3B82F6",
  "is_active": true,
  "question_count": 500,
  "created_at": "...",
  "updated_at": "...",
  "deleted_at": null,
  "is_deleted": false,
  "created_by_name": "Admin",
  "updated_by_name": null
}
```

---

### 8.3 Tags

```
GET    /api/simulados/catalog/tags/
POST   /api/simulados/catalog/tags/         (admin)
GET    /api/simulados/catalog/tags/{id}/
PATCH  /api/simulados/catalog/tags/{id}/    (admin)
DELETE /api/simulados/catalog/tags/{id}/    (admin, soft delete)
```

**POST/PATCH Body:**
```json
{ "name": "Raciocinio Logico", "color": "#10B981", "is_active": true }
```

---

### 8.4 Bancas

```
GET    /api/simulados/catalog/bancas/
POST   /api/simulados/catalog/bancas/         (admin)
GET    /api/simulados/catalog/bancas/{id}/
PATCH  /api/simulados/catalog/bancas/{id}/    (admin)
DELETE /api/simulados/catalog/bancas/{id}/    (admin, soft delete)
```

**POST/PATCH Body:**
```json
{
  "name": "VUNESP",
  "sigla": "VUNESP",
  "is_active": true,
  "scoring_rule_id": "uuid-da-regra"
}
```

**Response schema:**
```json
{
  "id": "uuid",
  "name": "VUNESP",
  "slug": "vunesp",
  "sigla": "VUNESP",
  "is_active": true,
  "scoring_rule_id": "uuid",
  "scoring_rule_name": "Padrao",
  "correct_points": 1.0,
  "wrong_points": 0.0,
  "blank_points": 0.0,
  "created_at": "...",
  "updated_at": "..."
}
```

---

### 8.5 Regras de Pontuacao (ScoringRules)

```
GET    /api/simulados/catalog/scoring-rules/
POST   /api/simulados/catalog/scoring-rules/         (admin)
GET    /api/simulados/catalog/scoring-rules/{id}/
PATCH  /api/simulados/catalog/scoring-rules/{id}/    (admin, nao permite editar regras de sistema)
DELETE /api/simulados/catalog/scoring-rules/{id}/    (admin, nao permite deletar regras de sistema ou em uso)
```

**POST/PATCH Body:**
```json
{
  "name": "CESPE/Cebraspe",
  "correct_points": 1.0,
  "wrong_points": -1.0,
  "blank_points": 0.0
}
```

**Response schema:**
```json
{
  "id": "uuid",
  "name": "CESPE/Cebraspe",
  "correct_points": 1.0,
  "wrong_points": -1.0,
  "blank_points": 0.0,
  "is_system": false,
  "created_at": "...",
  "updated_at": "..."
}
```

---

## 9. Convites

### 9.1 Listar Convites Recebidos

```
GET /api/simulados/my-invites/
```

**Permissao:** Autenticado
Retorna todos os convites recebidos pelo email do usuario atual.

**Response 200:** Array de `QuizInvite`.

---

### 9.2 Listar Convites Enviados

```
GET /api/simulados/my-sent-invites/
```

**Permissao:** Autenticado
Retorna todos os convites enviados pelo usuario para seus simulados.

---

### 9.3 Listar Convites de um Simulado

```
GET /api/simulados/{quiz_id}/invites/
```

**Permissao:** Autenticado (criador, admin, ou participante)

---

### 9.4 Enviar Convite

```
POST /api/simulados/{quiz_id}/invites/
```

**Permissao:** Autenticado (criador ou admin)

**Body:**
```json
{ "email": "amigo@email.com" }
```

**Response 201:** Objeto `QuizInvite`.

---

### 9.5 Revogar Convite

```
DELETE /api/simulados/{quiz_id}/invites/{invite_id}/
```

**Permissao:** Autenticado (criador ou admin)
**Response 204:** Sem body.

---

### 9.6 Responder Convite (Aceitar/Recusar)

```
POST /api/simulados/{quiz_id}/invites/{invite_id}/respond/
```

**Permissao:** Autenticado (somente o convidado)

**Body:**
```json
{ "action": "accept" }
```
ou
```json
{ "action": "decline" }
```

**Response 200:** Objeto `QuizInvite` atualizado.

**Schema `QuizInvite`:**
```json
{
  "id": "uuid",
  "email": "amigo@email.com",
  "token": "abc123",
  "status": "pending",
  "created_at": "...",
  "accepted_at": null,
  "expires_at": "...",
  "quiz_id": "uuid",
  "quiz_title": "Simulado VUNESP 2024",
  "quiz_description": "...",
  "quiz_cargo": "Tecnico",
  "quiz_visibility": "private",
  "quiz_time_limit": 120,
  "quiz_allowed_attempts": 1,
  "quiz_start_date": "...",
  "quiz_end_date": "...",
  "quiz_tiebreak_criteria": [],
  "quiz_nature_name": "Concurso",
  "quiz_banca_name": "VUNESP",
  "quiz_banca_sigla": "VUNESP",
  "quiz_question_count": 30,
  "creator_name": "Joao Silva",
  "creator_email": "joao@email.com"
}
```

**Status possiveis:** `pending`, `accepted`, `declined`, `revoked`, `expired`

---

### 9.7 Buscar Usuarios (Autocomplete para Convites)

```
GET /api/simulados/users/search/?q=joao
```

**Permissao:** Autenticado
**Throttle:** 30 requisicoes/minuto

**Response 200:** Array de usuarios com nome e email.

---

## 10. Notificacoes

### 10.1 Listar Notificacoes

```
GET /api/simulados/notifications/
```

**Permissao:** Autenticado

**Response 200:**
```json
{
  "unread_count": 3,
  "notifications": [
    {
      "id": "uuid",
      "type": "quiz_invite",
      "title": "Convite para: Simulado VUNESP",
      "body": "Voce foi convidado por Joao Silva...",
      "is_read": false,
      "link": "/convites",
      "invite_id": "uuid",
      "invite_quiz_id": "uuid",
      "created_at": "..."
    }
  ]
}
```

**Tipos de notificacao:** `quiz_invite`, `invite_accepted`, `invite_declined`

---

### 10.2 Marcar Notificacao como Lida

```
POST /api/simulados/notifications/{notification_id}/read/
```

**Permissao:** Autenticado
**Response 200:** `{ "detail": "Notificacao(oes) marcada(s) como lida(s)." }`

---

### 10.3 Marcar Todas como Lidas

```
POST /api/simulados/notifications/read-all/
```

**Permissao:** Autenticado
**Response 200:** `{ "detail": "Notificacao(oes) marcada(s) como lida(s)." }`

---

### 10.4 Deletar Notificacao

```
DELETE /api/simulados/notifications/{notification_id}/
```

**Permissao:** Autenticado
**Response 204:** Sem body.

---

## 11. Meus Simulados (Atalhos)

Permite ao usuario "incorporar" simulados publicos de terceiros para acessar rapidamente.

### 11.1 Listar Meus Simulados

```
GET /api/simulados/meus/
```

**Permissao:** Autenticado
Retorna simulados criados pelo usuario + simulados incorporados.

**Response 200:** Array de `MyQuiz`.

**Schema `MyQuiz`:**
```json
{
  "id": "uuid",
  "quiz_number": 42,
  "title": "Simulado VUNESP 2024",
  "description": "...",
  "nature_name": "Concurso Publico",
  "banca_name": "VUNESP",
  "banca_sigla": "VUNESP",
  "status": "published",
  "visibility": "public",
  "time_limit_minutes": 120,
  "allowed_attempts": 1,
  "scoring_mode": "standard",
  "cargo": "Tecnico Administrativo",
  "orgao": "TRT-2",
  "question_count": 30,
  "discipline_names": ["Matematica", "Portugues"],
  "tag_names": ["Raciocinio Logico"],
  "participant_count": 50,
  "locality_summary": ["SP / Sao Paulo"],
  "start_date": "...",
  "end_date": "...",
  "is_indeterminate": false,
  "created_at": "...",
  "updated_at": "...",
  "creator_name": "Joao Silva",
  "origin": "incorporated",
  "shortcut_id": "uuid",
  "my_last_participation": {
    "id": "uuid",
    "score": 22,
    "total_points": 30,
    "percentage": 73.3,
    "finished_at": "2024-06-15T10:00:00Z"
  },
  "my_attempts_used": 1
}
```

**`origin`:** `"mine"` (criou) ou `"incorporated"` (incorporou)

---

### 11.2 Incorporar Simulado

```
POST /api/simulados/{quiz_id}/incorporar/
```

**Permissao:** Autenticado
**Body:** `{}` (vazio)

**Erros:**
- `400`: Simulado privado ou criado pelo proprio usuario
- `200`: Ja incorporado anteriormente

**Response 201:** `{ "detail": "Quiz incorporado com sucesso." }`

---

### 11.3 Remover Simulado Incorporado

```
DELETE /api/simulados/{quiz_id}/remover-incorporado/
```

**Permissao:** Autenticado
**Response 204:** Sem body.

---

## 12. Feedback Inteligente com IA

### 12.1 Chat de Feedback de Desempenho

```
POST /api/simulados/{quiz_id}/feedback/
```

**Permissao:** Autenticado (deve ter pelo menos uma participacao concluida)

**Body:**
```json
{
  "message": "O que devo estudar para melhorar?",
  "history": [
    { "role": "user", "content": "Como foi meu desempenho?" },
    { "role": "assistant", "content": "Seu desempenho foi..." }
  ]
}
```

**Response 200:**
```json
{
  "response": "## Diagnostico Geral\n\nSeu desempenho geral foi **73.3%**...\n\n## Pontos Fortes\n..."
}
```

> O historico aceita ate 12 mensagens anteriores. A resposta e texto Markdown.
> Requer `DEEPSEEK_API_KEY` configurada no backend.

---

## 13. Administracao de Usuarios

> Todos os endpoints desta secao requerem role `admin`.

### 13.1 Listar Usuarios

```
GET /api/accounts/users/
```

**Response 200:** Array de `UserAdmin` com profile e roles.

---

### 13.2 Criar Usuario (Admin)

```
POST /api/accounts/users/
```

**Body:** Mesmo schema de registro (secao 3.1), campos opcionais de formacao academica incluidos.
Senha e opcional — se nao fornecida, e gerada automaticamente e enviada por email.

**Response 201:** Objeto `UserAdmin`.

---

### 13.3 Alterar Role do Usuario

```
POST   /api/accounts/users/{user_id}/roles/
DELETE /api/accounts/users/{user_id}/roles/
```

**Body:** `{ "role": "admin" }` ou `{ "role": "participant" }`

---

### 13.4 Ativar/Desativar Usuario

```
PATCH /api/accounts/users/{user_id}/active/
```

**Body:** `{ "is_active": false }`

---

### 13.5 Redefinir Senha de Usuario

```
POST /api/accounts/users/{user_id}/reset-password/
```

**Body:** `{}` (vazio)
Gera nova senha e envia por email. So funciona para usuarios nao-admin.

---

### 13.6 Logs de Auditoria

```
GET /api/accounts/audit/logs/
```

**Permissao:** Admin
Retorna historico de acoes administrativas.

---

## 14. Avisos Globais (Notices)

### 14.1 Listar Avisos Ativos

```
GET /api/simulados/notices/
```

**Permissao:** Autenticado
Retorna avisos ativos e vigentes (dentro do periodo `starts_at`/`ends_at`).

**Response 200:** Array de:
```json
{
  "id": "uuid",
  "title": "Manutencao programada",
  "message": "O sistema ficara indisponivel no domingo das 02h as 04h.",
  "notice_type": "warning",
  "priority": 1,
  "starts_at": "...",
  "ends_at": "...",
  "created_at": "..."
}
```

**Tipos de aviso:** `info`, `warning`, `error`, `success`

---

### 14.2 Dispensar Aviso

```
POST /api/simulados/notices/{notice_id}/dismiss/
```

**Permissao:** Autenticado
**Response 200:** `{ "detail": "Aviso dispensado." }`

---

### 14.3 Gerenciar Avisos (Admin)

```
GET    /api/simulados/notices/admin/
POST   /api/simulados/notices/
PATCH  /api/simulados/notices/{notice_id}/
DELETE /api/simulados/notices/{notice_id}/
```

**Permissao:** Admin

**POST/PATCH Body:**
```json
{
  "title": "Manutencao programada",
  "message": "Detalhes do aviso...",
  "notice_type": "warning",
  "is_active": true,
  "priority": 1,
  "starts_at": "2024-06-15T02:00:00Z",
  "ends_at": "2024-06-15T04:00:00Z"
}
```

---

## 15. Schemas de Dados

### Schema `Quiz` (resposta completa)

```json
{
  "id": "uuid",
  "quiz_number": 42,
  "title": "Simulado VUNESP 2024",
  "description": "Simulado para concurso...",
  "nature_id": "uuid",
  "nature_name": "Concurso Publico",
  "banca_id": "uuid",
  "banca_name": "VUNESP",
  "banca_sigla": "VUNESP",
  "disciplines": [
    { "discipline_id": "uuid", "discipline_name": "Matematica", "question_count": 15 }
  ],
  "localities": [
    {
      "id": "uuid",
      "state_code": "SP",
      "state_name": "Sao Paulo",
      "city_name": "Sao Paulo",
      "immediate_vacancies": 10,
      "reserve_vacancies": 5,
      "scope_type": "municipal",
      "scope_type_display": "Municipal",
      "label": "SP / Sao Paulo",
      "created_at": "..."
    }
  ],
  "status": "published",
  "visibility": "public",
  "is_active": true,
  "invite_code": "abc123",
  "time_limit_minutes": 120,
  "allowed_attempts": 1,
  "max_participants": null,
  "cargo": "Tecnico Administrativo",
  "orgao": "TRT-2",
  "edital": "001/2024",
  "scoring_mode": "standard",
  "question_count": 30,
  "tag_names": ["Raciocinio Logico"],
  "total_points": 30,
  "tiebreak_criteria": ["maior_idade"],
  "start_date": "2024-06-01T08:00:00Z",
  "end_date": "2024-06-30T23:59:00Z",
  "is_indeterminate": false,
  "created_at": "...",
  "updated_at": "...",
  "creator_name": "Joao Silva",
  "created_by_name": "Joao Silva",
  "updated_by_name": null,
  "share_url": "http://localhost:3000/simulados/uuid?code=abc123"
}
```

---

### Schema `Question` (resposta completa)

```json
{
  "id": "uuid",
  "text": "Qual e a capital do Brasil?",
  "image": null,
  "type": "multiple_choice",
  "is_active": true,
  "points": 1,
  "order_index": 0,
  "options": [
    { "id": "uuid", "text": "Brasilia", "is_correct": true, "order_index": 0 },
    { "id": "uuid", "text": "Sao Paulo", "is_correct": false, "order_index": 1 }
  ],
  "nature_id": "uuid",
  "nature_name": "Concurso Publico",
  "discipline_id": "uuid",
  "discipline_name": "Geografia",
  "discipline_slug": "geografia",
  "banca_id": "uuid",
  "banca_name": "VUNESP",
  "tags": [
    { "id": "uuid", "name": "Conhecimentos Gerais", "color": "#10B981" }
  ],
  "created_at": "...",
  "updated_at": "...",
  "created_by_name": "Admin",
  "updated_by_name": null
}
```

---

### Schema `User` (autenticado)

```json
{
  "id": "uuid",
  "email": "joao@email.com",
  "profile": {
    "id": "uuid",
    "first_name": "Joao",
    "last_name": "Silva",
    "full_name": "Joao Silva",
    "cpf": "12345678901",
    "phone": "11999998888",
    "avatar_url": "https://...",
    "birth_date": "1990-05-20",
    "city": "Sao Paulo",
    "state": "SP",
    "is_mesario": false,
    "is_jurado": false,
    "is_military": false,
    "pcd": false,
    "raca_cor": "nao_informado",
    "raca_cor_display": "Nao Informado",
    "education_level": "graduacao",
    "education_level_display": "Graduacao",
    "academic_formations": [],
    "certifications": [],
    "languages": [],
    "professional_profile": null,
    "created_at": "...",
    "updated_at": "..."
  },
  "roles": ["participant"]
}
```

---

## 16. Erros e Codigos HTTP

| Codigo | Significado | Quando ocorre |
|--------|-------------|---------------|
| `200` | OK | Requisicao bem-sucedida |
| `201` | Created | Recurso criado com sucesso |
| `204` | No Content | Operacao bem-sucedida sem retorno (DELETE) |
| `400` | Bad Request | Dados invalidos, validacao falhou |
| `401` | Unauthorized | Token ausente, invalido ou expirado |
| `403` | Forbidden | Sem permissao para a acao |
| `404` | Not Found | Recurso nao encontrado |
| `409` | Conflict | Conflito de dados (ex: simulado duplicado) |
| `429` | Too Many Requests | Limite de throttle atingido |
| `500` | Internal Server Error | Erro no servidor |
| `502` | Bad Gateway | Erro ao contatar API externa (IA) |

**Formato padrao de erro:**
```json
{ "detail": "Mensagem de erro em portugues." }
```

**Erros de validacao de campo:**
```json
{
  "email": ["Este e-mail ja esta em uso."],
  "cpf": ["CPF deve conter 11 digitos."]
}
```

---

## Notas Importantes para o Agente Mobile

### Autenticacao no React Native

1. O backend retorna os tokens JWT como cookies HttpOnly — **no mobile, o `Authorization: Bearer` header e a abordagem correta**.
2. O backend aceita ambos (cookie tem prioridade, mas Bearer header funciona normalmente).
3. Salve `access_token` e `refresh_token` no `SecureStore` do Expo.
4. Implemente renovacao automatica no interceptor do axios (ver secao 2).

### CORS e Credenciais

O backend tem `CORS_ALLOW_CREDENTIALS = True`. Para o mobile com axios, nao e necessario `withCredentials` se usar o header Bearer.

### Soft Delete

Recursos com soft delete (Disciplinas, Bancas, Tags, Questoes, Simulados) nao sao realmente deletados — apenas marcados. O endpoint DELETE retorna `204` normalmente.

### UUIDs

Todos os IDs sao UUIDs v4 no formato string: `"550e8400-e29b-41d4-a716-446655440000"`.

### Datas e Horarios

Todas as datas retornadas estao em ISO 8601 com fuso UTC. O backend usa `America/Sao_Paulo` internamente. Converta para o fuso local do usuario no frontend.

### Paginacao

A API atual nao implementa paginacao — retorna todos os registros. Para listas grandes, implemente paginacao no frontend com slicing.

### Imagens de Questoes

O campo `image` em questoes retorna a URL completa do arquivo servido pelo Django media. Para producao: `http://<host>/media/<path>`.
