# Diário da Horta do Campus

Aplicação web full-stack desenvolvida para o controle, registro e consulta histórica das regas realizadas nos canteiros da horta. O sistema permite acompanhar quando cada cultivo recebeu irrigação pela última vez, garantindo rastreabilidade operacional com persistência em banco de dados relacional e evitando falhas ou excessos no manejo hídrico.

---

## 1. Contexto Acadêmico

- **Instituição:** Centro Universitário São Lucas (Afya)
- **Disciplina:** Programação para Sistemas Web
- **Tecnologias Base:** React, Vite, JavaScript (ES6+), Bun e SQLite (`bun:sqlite`)

---

## 2. Objetivos e Escopo

A gestão manual de irrigação dificulta a verificação rápida de quais canteiros já foram atendidos no dia corrente ou há quanto tempo determinada cultura foi regada. Esta aplicação centraliza os lançamentos em uma interface web estruturada em componentes e páginas dedicadas, integrada a uma API REST com persistência em SQLite, atendendo aos seguintes requisitos funcionais:

- **RF01 — Cadastro e Edição de Canteiros:** Permitir a criação e atualização de canteiros (nome e cultura) via janela modal sem necessidade de trocar de página.
- **RF02 — Cadastro de Regas:** Registrar novas operações de rega informando o canteiro, a data da execução, o nome fictício do responsável e uma observação opcional.
- **RF03 — Edição de Regas:** Permitir a alteração de registros previamente cadastrados para correção de dados.
- **RF04 — Listagem Cronológica:** Exibir o histórico completo de regas ordenado da data mais recente para a mais antiga.
- **RF05 — Filtragem por Canteiro:** Disponibilizar seletor para filtrar os registros exibidos de acordo com um canteiro específico.
- **RF06 — Resumo da Última Rega:** Apresentar um painel consolidado contendo a data da rega mais recente de cada canteiro cadastrado.

---

## 3. Modelagem de Dados (SQLite)

A persistência é realizada no arquivo `horta.sqlite` por meio de duas tabelas relacionais com integridade referencial ativada (`PRAGMA foreign_keys = ON`):

### 3.1. Tabela `canteiros`

| Coluna | Tipo SQLite | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único do canteiro. |
| `nome` | `TEXT` | `NOT NULL` | Designação ou identificação do canteiro. |
| `cultura` | `TEXT` | `NOT NULL` | Espécie ou cultura vegetal plantada no canteiro. |

### 3.2. Tabela `regas`

| Coluna | Tipo SQLite | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único do registro de rega. |
| `canteiro_id` | `INTEGER` | `NOT NULL`, `FOREIGN KEY` | Referência ao `id` do canteiro regado. |
| `data` | `TEXT` | `NOT NULL`, `UNIQUE(canteiro_id, data)` | Data da rega no formato ISO `YYYY-MM-DD`. |
| `responsavel` | `TEXT` | `NOT NULL` | Nome fictício do integrante que efetuou a rega. |
| `observacao` | `TEXT` | Opcional (`NULL` permitido) | Anotações complementares sobre o estado do solo ou cultivo. |

---

## 4. Regras de Negócio

O sistema aplica duas validações obrigatórias no frontend e no backend (API e banco de dados):

1. **RN01 — Restrição Temporal:** A data informada para a rega deve ser igual ou anterior à data atual do sistema (`data <= hoje`). Lançamentos com datas futuras são bloqueados tanto pelo atributo `max` do formulário quanto pela validação no servidor.
2. **RN02 — Unicidade Diária por Canteiro:** É permitido apenas **um registro de rega por canteiro em um mesmo dia**. A restrição `UNIQUE(canteiro_id, data)` no SQLite impede lançamentos duplicados, fazendo a API retornar status HTTP `409 Conflict` com mensagem explicativa.

---

## 5. Arquitetura e Estrutura de Diretórios

O projeto separa a camada de servidor/persistência (`server/`) da interface de usuário em React (`src/`):

```text
diario-horta-campus/
├── server/
│   ├── db.js                  # Conexão bun:sqlite, criação de tabelas e dados iniciais (seed)
│   └── index.js               # Servidor HTTP nativo (Bun.serve) com endpoints REST
├── src/
│   ├── components/
│   │   ├── CanteiroModal.jsx  # Modal para cadastro e edição de canteiros na mesma tela
│   │   └── Navbar.jsx         # Barra de navegação entre o Diário de Regas e Canteiros
│   ├── pages/
│   │   ├── CanteirosPage.jsx  # Tela de listagem e gerenciamento de canteiros
│   │   └── RegasPage.jsx      # Página dedicada ao diário, formulário e histórico de regas
│   ├── App.jsx                # Orquestração da navegação entre páginas
│   └── main.jsx               # Ponto de entrada e montagem da aplicação React
├── horta.sqlite               # Banco de dados SQLite gerado automaticamente na execução
├── index.html                 # Documento HTML base
├── package.json               # Dependências e scripts do projeto
└── vite.config.js             # Configurações do bundler Vite
```

---

## 6. Instalação e Execução

### 6.1. Pré-requisitos

* **Bun** instalado no ambiente (responsável tanto pelo servidor backend e driver SQLite nativo quanto pela execução do frontend).

### 6.2. Passo a Passo para Execução

Como a aplicação possui backend e frontend desacoplados, é necessário manter **dois terminais abertos** na pasta raiz do projeto:

**1. Clonar o repositório e instalar dependências:**

```bash
git clone <url-do-repositorio>
cd diario-horta-campus
bun install
```

**2. Terminal 1 — Iniciar o Servidor Backend e o Banco SQLite:**

```bash
bun run --watch server/index.js
```

*O servidor será iniciado em `http://localhost:3001` e criará automaticamente o arquivo `horta.sqlite` com dois canteiros iniciais.*

**3. Terminal 2 — Iniciar a Interface Frontend (React + Vite):**

```bash
bun run dev
```

*Acesse a aplicação no navegador pelo endereço local exibido no terminal (por padrão, `http://localhost:5173`).*

---

## 7. Plano de Testes Funcionais

Para validar a conformidade da aplicação com os requisitos e regras de negócio, execute os casos de teste descritos abaixo:

| Caso de Teste | Procedimento | Resultado Esperado |
| :--- | :--- | :--- |
| **CT01 — Histórico em dias distintos** | Cadastrar duas regas em datas diferentes (ex.: ontem e hoje) para o **Canteiro Norte**. | Ambos os registros são salvos no SQLite, listados em ordem decrescente (mais recente primeiro) e o resumo exibe a rega de hoje como última rega. |
| **CT02 — Bloqueio de duplicidade diária** | Tentar cadastrar uma segunda rega na data de hoje para o mesmo **Canteiro Norte**. | A API bloqueia o salvamento (HTTP 409) e exibe alerta informando que já existe registro para este canteiro nesta data (RN02). |
| **CT03 — Independência entre canteiros** | Cadastrar uma rega na data de hoje para o **Canteiro Sul**. | O registro é aceito normalmente, pois a restrição `UNIQUE(canteiro_id, data)` aplica-se individualmente por canteiro. |
| **CT04 — Validação de data futura** | Tentar cadastrar uma rega com data posterior ao dia atual. | O sistema impede o cadastro tanto no seletor de data quanto na API por violar a restrição temporal (RN01). |

---


## 8. Integrantes do Grupo

* Alexandre Bruno de Sousa Sutil
* André Vinícius de Sousa
* Caio Gabriel Falcão Nascimento
* Erik Gabriel Dantas Leite
* Gustavo Duque de Oliveira
* João Pedro de Jesus Andrade
* Regieglison Felipe Oliveira Maciel
* Vítor da Silva Mota
* Wenceslau Ruiz
* Jaime Vitor Martins Cunha