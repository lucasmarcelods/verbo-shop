# Documentação Técnica — Verbo Shop

Sistema de gestão de livraria para uso em web, Android e iOS.

---

## Sumário

1. [Visão Geral](#visão-geral)
2. [Stack Tecnológica](#stack-tecnológica)
3. [Estrutura de Pastas](#estrutura-de-pastas)
4. [Modelo de Dados](#modelo-de-dados)
5. [Perfis de Acesso](#perfis-de-acesso)
6. [Rotas e Telas](#rotas-e-telas)
7. [Camadas da Aplicação](#camadas-da-aplicação)
8. [Variáveis de Ambiente](#variáveis-de-ambiente)
9. [Histórico de Etapas](#histórico-de-etapas)

---

## Visão Geral

O Verbo Shop é um sistema de gestão para livraria de igreja com três perfis de uso distintos:

- **Admin**: controle total — livros, estoque, usuários e relatórios
- **Vendedor**: registro de vendas e consulta de estoque (somente leitura)
- **Cliente**: visualização do catálogo de livros disponíveis

---

## Stack Tecnológica

| Camada | Tecnologia | Versão |
|---|---|---|
| Mobile / Web | React Native + Expo | SDK 56 |
| Roteamento | Expo Router | v4 |
| Linguagem | TypeScript | — |
| Backend / Banco | Supabase | — |
| Autenticação | Supabase Auth | — |
| Hospedagem web | Vercel (previsto) | — |

---

## Estrutura de Pastas

```
verbo-shop/
├── app/                        # Expo Router — cada arquivo é uma tela/rota
│   ├── _layout.tsx             # Layout raiz com Stack navigator
│   ├── index.tsx               # Redirecionamento baseado no perfil logado
│   ├── (auth)/                 # Telas públicas (login, cadastro)
│   ├── (admin)/                # Telas exclusivas do administrador
│   ├── (seller)/               # Telas do vendedor
│   └── (customer)/             # Telas do cliente
├── components/                 # Componentes React reutilizáveis
│   ├── ui/                     # Componentes genéricos (Button, Input, Card...)
│   ├── books/                  # Componentes relacionados a livros
│   ├── sales/                  # Componentes relacionados a vendas
│   └── stock/                  # Componentes relacionados a estoque
├── services/                   # Funções de acesso ao Supabase (CRUD)
├── hooks/                      # Custom hooks React (estado + lógica)
├── lib/
│   ├── supabase.ts             # Instância configurada do cliente Supabase
│   └── utils.ts                # Funções auxiliares (formatação, cálculos)
├── types/
│   └── index.ts                # Interfaces TypeScript de todas as entidades
├── constants/
│   └── index.ts                # Enums, constantes e valores fixos da aplicação
└── assets/                     # Imagens, fontes e ícones
```

---

## Modelo de Dados

### Tabela: `users`
Armazena todos os usuários do sistema independente do perfil.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| name | text | Nome completo |
| email | text | E-mail único |
| phone | text | Telefone (opcional) |
| role | enum | `admin`, `seller`, `customer` |
| created_at | timestamp | Data de criação |

### Tabela: `categories`
Categorias dos livros. Entidade separada para garantir consistência (evita digitação livre e divergências de nomenclatura).

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| name | text | Nome da categoria (ex: Teologia, Infantil) |

### Tabela: `books`
Catálogo de livros da livraria.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| title | text | Título do livro |
| author | text | Autor |
| publisher | text | Editora |
| isbn | text | ISBN (opcional) |
| price | numeric | Preço de venda atual |
| cover_url | text | URL da imagem de capa |
| description | text | Descrição/sinopse |
| category_id | uuid | FK → categories |
| is_active | boolean | Define se aparece no catálogo do cliente |
| created_at | timestamp | Data de cadastro |

### Tabela: `stock`
Controle de quantidade em estoque por livro.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| book_id | uuid | FK → books |
| quantity | integer | Quantidade atual em estoque |
| min_quantity | integer | Quantidade mínima antes de alertar |
| updated_at | timestamp | Última atualização |

### Tabela: `sales`
Cabeçalho de cada venda realizada.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| seller_id | uuid | FK → users (vendedor) |
| customer_id | uuid | FK → users (nullable — venda anônima) |
| total_amount | numeric | Valor total da venda |
| payment_method | enum | `cash`, `card`, `pix` |
| notes | text | Observações opcionais |
| created_at | timestamp | Data/hora da venda |

### Tabela: `sale_items`
Itens individuais de cada venda. Permite múltiplos livros por venda.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| sale_id | uuid | FK → sales |
| book_id | uuid | FK → books |
| quantity | integer | Quantidade vendida |
| unit_price | numeric | Preço unitário **no momento da venda** |
| subtotal | numeric | quantity × unit_price |

> O `unit_price` é registrado no momento da venda para que alterações futuras de preço não afetem o histórico.

### Tabela: `stock_movements`
Auditoria de todas as entradas e saídas de estoque.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Chave primária |
| book_id | uuid | FK → books |
| type | enum | `entry` (entrada), `exit` (saída), `adjustment` (ajuste) |
| quantity | integer | Quantidade movimentada (sempre positivo) |
| reason | text | Motivo da movimentação |
| sale_id | uuid | FK → sales (nullable — preenchido apenas em saídas por venda) |
| created_by | uuid | FK → users (quem registrou) |
| created_at | timestamp | Data/hora da movimentação |

> Saídas por venda são criadas automaticamente pelo sistema quando uma venda é registrada. O vendedor não interage diretamente com essa tabela.

---

## Perfis de Acesso

| Funcionalidade | Admin | Vendedor | Cliente |
|---|---|---|---|
| Cadastrar/editar livros | ✅ | ❌ | ❌ |
| Ver catálogo | ✅ | ✅ | ✅ |
| Registrar entrada de estoque | ✅ | ❌ | ❌ |
| Consultar estoque | ✅ | ✅ (leitura) | ❌ |
| Ver movimentações de estoque | ✅ | ❌ | ❌ |
| Registrar venda | ✅ | ✅ | ❌ |
| Ver relatório de vendas | ✅ | Próprias | ❌ |
| Gerenciar usuários | ✅ | ❌ | ❌ |

---

## Rotas e Telas

### Grupo `(auth)` — Acesso público
| Arquivo | Rota | Descrição |
|---|---|---|
| `login.tsx` | `/login` | Tela de autenticação |
| `register.tsx` | `/register` | Cadastro de novo usuário |

### Grupo `(admin)` — Somente admin
| Arquivo | Rota | Descrição |
|---|---|---|
| `dashboard.tsx` | `/dashboard` | Painel principal com resumo |
| `books/index.tsx` | `/books` | Listagem de livros |
| `books/new.tsx` | `/books/new` | Formulário de cadastro de livro |
| `books/[id].tsx` | `/books/:id` | Formulário de edição de livro |
| `stock/index.tsx` | `/stock` | Visualização do estoque |
| `stock/entry.tsx` | `/stock/entry` | Registro de entrada de estoque |
| `stock/movements.tsx` | `/stock/movements` | Histórico de movimentações |
| `users/index.tsx` | `/users` | Gerenciamento de usuários |
| `reports/sales.tsx` | `/reports/sales` | Relatório de vendas |

### Grupo `(seller)` — Somente vendedor
| Arquivo | Rota | Descrição |
|---|---|---|
| `sales/new.tsx` | `/sales/new` | Registro de nova venda |
| `sales/history.tsx` | `/sales/history` | Histórico de vendas do vendedor |
| `stock/index.tsx` | `/stock` | Consulta de estoque (somente leitura) |

### Grupo `(customer)` — Cliente autenticado
| Arquivo | Rota | Descrição |
|---|---|---|
| `catalog/index.tsx` | `/catalog` | Listagem de livros disponíveis |
| `catalog/[id].tsx` | `/catalog/:id` | Detalhe de um livro |

---

## Camadas da Aplicação

```
Tela (app/)
  └── Hook (hooks/)          — gerencia estado, efeitos e lógica de negócio
       └── Service (services/) — executa queries e operações no Supabase
            └── lib/supabase.ts — instância do cliente configurada
```

### `lib/supabase.ts`
Inicializa e exporta o cliente Supabase com configuração de persistência de sessão via `AsyncStorage` (necessário para mobile). Usa variáveis de ambiente para URL e chave anônima.

### `types/index.ts`
Define todas as interfaces TypeScript das entidades do sistema (`User`, `Book`, `Sale`, `SaleItem`, `Stock`, `StockMovement`, `Category`) e os tipos enumerados (`UserRole`, `PaymentMethod`, `MovementType`).

---

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

> O prefixo `EXPO_PUBLIC_` é obrigatório para que o Expo exponha a variável ao código client-side.

---

## Histórico de Etapas

### Etapa 1 — Configuração do projeto ✅
**Data:** 2026-05-23

**O que foi feito:**
- Criação do projeto com `create-expo-app` (SDK 56, template TypeScript)
- Instalação do Expo Router v4 para roteamento file-based
- Instalação do Supabase JS client com suporte a AsyncStorage
- Configuração do `app.json` com scheme, bundleIdentifier e suporte a rotas tipadas
- Criação de toda a estrutura de pastas do projeto
- Criação de todos os arquivos de rota com placeholder (telas marcadas como "em construção")
- Definição de todas as interfaces TypeScript em `types/index.ts`
- Configuração do cliente Supabase em `lib/supabase.ts`
- Criação do `.env.example` com as variáveis necessárias
- Inicialização do repositório Git com `.gitignore` adequado
- Criação deste documento técnico

**Próximas etapas previstas:**
- Criar projeto no Supabase e configurar as tabelas do banco de dados
- Implementar autenticação (login/logout por perfil)
- Implementar o catálogo de livros (tela do cliente)
