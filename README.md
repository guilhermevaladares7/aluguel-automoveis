# 🚗 AlugaCar — Sistema Web de Aluguel de Automóveis 👨‍💻

> [!NOTE]
> Sistema web para **gestão de pedidos de aluguel de automóveis**: clientes solicitam e acompanham aluguéis, agentes (empresas e bancos) fazem a avaliação financeira dos pedidos, e bancos podem conceder contratos de crédito.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        O <b>AlugaCar</b> é um protótipo funcional desenvolvido em <b>três sprints</b> para a disciplina de Engenharia de Software da <b>PUC Minas</b>. Ele junta <i>modelagem UML</i> e <i>implementação</i> em <b>arquitetura MVC</b> com <b>Node.js</b>, <b>Express</b>, <b>EJS</b> e <b>MongoDB</b>. Clientes se cadastram com seus rendimentos, escolhem um automóvel e um período, e acompanham o status do pedido. Agentes analisam os pedidos pendentes e registram um parecer. O sistema atualiza o status automaticamente e aplica as regras de negócio do enunciado, como impedir que um pedido cancelado seja aprovado e permitir que apenas bancos concedam crédito.
      </div>
    </td>
    <td>
      <div>
        <img src="docs/img/logo.svg" alt="Logo do AlugaCar" width="120px"/>
      </div>
    </td>
  </tr>
</table>

---

## 🚧 Status do Projeto

[![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge)](#)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-007ec6?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-007ec6?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-007ec6?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-9-007ec6?style=for-the-badge&logo=mongoose&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-7-007ec6?style=for-the-badge&logo=ejs&logoColor=white)
![GitHub last commit](https://img.shields.io/github/last-commit/guilhermevaladares7/aluguel-automoveis?style=for-the-badge&logo=clockify)
![GitHub repo size](https://img.shields.io/github/repo-size/guilhermevaladares7/aluguel-automoveis?style=for-the-badge&logo=files)
[![Licença](https://img.shields.io/badge/Licença-MIT-007ec6?style=for-the-badge&logo=opensourceinitiative)](LICENSE)

**Sprint 3 concluída:** protótipo funcional com todos os requisitos obrigatórios e os CRUDs completos de clientes, agentes, automóveis e contratos de crédito.

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Regras de Negócio](#-regras-de-negócio)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Modelos UML](#modelos-uml)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de Ambiente](#-variáveis-de-ambiente)
  - [Instalação de Dependências](#-instalação-de-dependências)
  - [Inicialização do Banco de Dados (MongoDB)](#-inicialização-do-banco-de-dados-mongodb)
  - [Dados de Exemplo](#-dados-de-exemplo)
  - [Como Executar a Aplicação](#-como-executar-a-aplicação)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Funcionalidades Implementadas e Pendências](#-funcionalidades-implementadas-e-pendências)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis
* 📖 **Modelos UML e evolução entre sprints:** [docs/uml](docs/uml/README.md)
  > 📚 Diagramas de casos de uso, classes, pacotes, componentes e estados, com o histórico de mudanças de cada sprint.
* 📝 **Histórias de usuário:** [docs/historias-de-usuario.md](docs/historias-de-usuario.md)
  > 🧾 Histórias dos perfis Visitante, Cliente, Agente e Agente Banco, com critérios de aceitação.
* 🌐 **Demo online:** não disponível. O protótipo roda localmente (veja [Deploy](#-deploy)).

---

## 📝 Sobre o Projeto

- **Por que existe:** locadoras e instituições financeiras precisam organizar os pedidos de aluguel e decidir, com base na renda do cliente, se cada pedido pode ser aprovado, além de registrar quem tomou a decisão.
- **Problema que resolve:** concentra num só sistema o cadastro de clientes (com até três fontes de renda), automóveis e agentes, o ciclo de vida do pedido (análise → aprovação/reprovação → execução) e o contrato de crédito opcional.
- **Contexto:** acadêmico, como trabalho da PUC Minas desenvolvido em três sprints que combinam modelagem UML e implementação.
- **Onde pode ser usado:** cenário simulado de uma locadora (agente do tipo empresa) que trabalha com um banco parceiro (agente do tipo banco) para financiar aluguéis.

### Perfis de acesso

| Perfil | O que pode fazer |
| :--- | :--- |
| **Visitante** | Cadastrar-se como cliente ou agente e entrar no sistema. |
| **Cliente** | Manter o próprio cadastro, consultar automóveis, criar/editar/cancelar os próprios pedidos, acompanhar o status e confirmar a execução de pedidos aprovados. |
| **Agente (Empresa ou Banco)** | Consultar clientes e agentes, manter automóveis, consultar pedidos pendentes e registrar a avaliação financeira. |
| **Agente do tipo Banco** | Tudo que o agente faz e, além disso, conceder e manter contratos de crédito. |

### Dados mínimos do agente

| Campo | Descrição |
| :--- | :--- |
| Nome (razão social) | Nome da empresa ou do banco. |
| E-mail e senha | Credenciais de acesso. A senha é guardada criptografada. |
| CNPJ | 14 dígitos, único no sistema. |
| Endereço | Logradouro, bairro, cidade, UF e CEP. |
| Tipo | `EMPRESA` ou `BANCO`. |

### Status do pedido

| Status | Significado |
| :--- | :--- |
| **Em análise** | Pedido criado pelo cliente e aguardando avaliação. |
| **Aprovado** | Pedido aprovado financeiramente pelo agente. |
| **Reprovado** | Pedido recusado na análise financeira. |
| **Cancelado** | Pedido cancelado pelo cliente. |
| **Contrato em execução** | Pedido aprovado e confirmado pelo cliente para execução do contrato. |

As transições permitidas estão no [diagrama de estados](docs/uml/sprint-3/estados-pedido.puml). Nenhum status além dos sugeridos no enunciado foi criado.

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação por perfil:** cadastro, login e logout. A senha é criptografada com bcrypt e a sessão fica salva no MongoDB.
- 👤 **CRUD de clientes:** dados pessoais, endereço e até 3 vínculos empregatícios com rendimentos.
- 🏢 **CRUD de agentes:** empresas e bancos com CNPJ, endereço e tipo.
- 🚙 **CRUD de automóveis:** matrícula, placa, marca, modelo, ano e proprietário (cliente, empresa ou banco).
- 📋 **Pedidos de aluguel:** criação, consulta, edição, cancelamento, filtro por status e confirmação de execução.
- 🕒 **Histórico do pedido:** linha do tempo com cada mudança de status, a data e quem fez (cliente, empresa ou banco).
- 💰 **Avaliação financeira:** lista de pendentes com a renda do cliente; parecer, justificativa, data e agente responsável.
- 🏦 **Contratos de crédito:** concedidos por bancos a pedidos aprovados, com valor financiado, prazo, parcela e situação.
- 📊 **Painel inicial:** totais de pedidos por status com barra de distribuição (agregação `$group` do MongoDB). Para bancos, mostra também os contratos ativos e o total financiado.
- 🚙 **Vitrine de automóveis:** cards com dados do veículo, proprietário e atalho para solicitar o aluguel.

---

## 📏 Regras de Negócio

| Regra do enunciado | Onde é garantida no código |
| :--- | :--- |
| Apenas usuários cadastrados podem utilizar o sistema. | `middlewares/autenticacao.js` → `exigirLogin` em todas as rotas internas |
| Cliente cria, edita, consulta e cancela apenas os próprios pedidos. | `Pedido.pertenceAo()` + `buscarPedidoDoCliente()` no `pedidoController` |
| Pedido cancelado não pode ser aprovado nem colocado em execução. | `Pedido.avaliar()` e `Pedido.confirmarExecucao()` |
| Apenas agentes realizam avaliações financeiras. | Rota `/avaliacoes` com `exigirAgente` + verificação em `Pedido.avaliar()` |
| A avaliação registra o agente que a realizou. | `Pedido.avaliar()` preenche `avaliacao.agente`, `avaliacao.data` e `pedido.agente` |
| Cliente tem no máximo 3 vínculos de emprego/rendimento. | Validador do campo `empregos` em `models/Cliente.js` |
| Contrato de crédito só pode ser concedido por agente do tipo banco. | Validador do campo `banco` em `models/ContratoCredito.js` e `services/contratoService.concederContrato()` |
| Automóvel deve ter proprietário identificado (cliente, empresa ou banco). | Campo `proprietario` obrigatório, com validação de existência em `models/Automovel.js` |

**Regras adicionais (decisões técnicas):**

- A data de início não pode estar no passado e a de término deve ser posterior à de início.
- Um automóvel não pode ter dois pedidos **aprovados** ou **em execução** com períodos que se sobrepõem. Isso é verificado ao criar ou editar o pedido e também na aprovação.
- Só pedidos **em análise** podem ser editados, e só pedidos **em análise** ou **aprovados** podem ser cancelados.
- Ao cancelar um pedido aprovado que tem contrato de crédito, o contrato passa para a situação **Cancelado** (`services/pedidoService.cancelarPedido()`).
- Não é possível excluir clientes, agentes ou automóveis que tenham pedidos, avaliações, contratos ou automóveis vinculados, o que preserva o histórico.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

* **Renderização:** páginas geradas no servidor com **EJS 7** (camada *View* do MVC)
* **Linguagem:** HTML5 e JavaScript (apenas `confirm()` em ações destrutivas)
* **Estilização:** CSS puro (`src/public/css/style.css`), sem frameworks

### 🖥️ Back-end

* **Linguagem/Runtime:** JavaScript, **Node.js 20+**
* **Framework:** **Express 5**
* **Banco de Dados:** **MongoDB**
* **ODM:** **Mongoose 9** (schemas, validações e *discriminators*)
* **Formulários:** **method-override** para enviar `PUT` e `DELETE` a partir de formulários HTML
* **Autenticação:** sessões com **express-session** salvas no MongoDB via **connect-mongo**, e senhas criptografadas com **bcryptjs**
* **Configuração:** **dotenv** para variáveis de ambiente

### ⚙️ Infraestrutura & DevOps

* **Containerização:** **Docker Compose** (opcional, apenas para subir o MongoDB)
* **Modelagem:** **PlantUML** (diagramas versionados como texto)
* **Testes:** `node:test`, o executor de testes nativo do Node.js

---

## 🏗 Arquitetura

O sistema é um **monólito web em MVC (Model-View-Controller)**, com renderização no servidor:

- **Model (`src/models`):** schemas do Mongoose que definem os dados, as validações e as **regras de negócio**. Exemplos: `pedido.avaliar()`, `pedido.cancelar()`, `pedido.confirmarExecucao()` e `cliente.rendaTotal()`. Os models não sabem nada sobre HTTP nem sobre telas.
- **View (`src/views`):** templates EJS que recebem dados prontos do controller e geram o HTML. Trechos reutilizados (cabeçalho, rodapé, campos de endereço e etiqueta de status) ficam em `partials`.
- **Controller (`src/controllers`):** recebe a requisição, lê o formulário (`req.body`), chama os models (ou um serviço) e decide a resposta: view, status HTTP (404, 403, **422** em erro de validação) ou redirecionamento (PRG).

Camadas de apoio:

- **Services (`src/services`):** casos de uso que envolvem **vários objetos** e por isso não pertencem a um único model: `concederContrato()` (pedido + banco + contrato) e `cancelarPedido()` (pedido + contrato).

- **Routes (`src/routes`):** ligam cada URL + método HTTP a uma função do controller e aplicam os middlewares de permissão.
- **Middlewares (`src/middlewares`):** carregam o usuário logado (`carregarUsuario`), exigem login e perfil (`exigirLogin`, `exigirCliente`, `exigirAgente`, `exigirBanco`), validam IDs e passam mensagens de feedback entre requisições.
- **Utils (`src/utils`):** formatação de datas, moeda, CPF e CNPJ, além da tradução de erros do Mongoose para mensagens amigáveis.

**Fluxo de uma requisição** (exemplo: agente aprova um pedido):

```
POST /avaliacoes/:id
  → routes/avaliacaoRoutes.js  (exigirLogin, exigirAgente, validarId)
  → controllers/avaliacaoController.registrar()
      → models/Pedido.avaliar(agente, parecer, observacao)   ← regras de negócio
      → pedido.save()                                         ← MongoDB
  → redirect /pedidos/:id → views/pedidos/show.ejs
```

**Decisões arquiteturais:**

- **Herança com *discriminators*:** `Cliente` e `Agente` herdam de `Usuario` e ficam na mesma coleção `usuarios`, diferenciados pelo campo `perfil`. Assim, o login é único e a herança do diagrama de classes é mapeada diretamente.
- **Subdocumentos embutidos:** `Endereco`, `Emprego` e `AvaliacaoFinanceira` ficam dentro do documento pai (composição na UML), porque não existem sozinhos e são sempre lidos junto com ele.
- **Referências:** `Pedido`, `Automovel` e `ContratoCredito` ficam em coleções próprias e se ligam por `ObjectId`, usando `populate()` quando é preciso mostrar os dados relacionados.
- **Fat Model, Skinny Controller + camada de serviço:** regras de um único objeto ficam no model; regras que envolvem vários objetos ficam em `services/`. Os controllers só tratam HTTP, e as regras podem ser testadas sem servidor.
- **Mongoose como repositório:** o model do Mongoose concentra domínio e persistência (`find`, `save`). Não criamos uma camada `repository` separada porque o Mongoose já isola o acesso ao MongoDB, e uma camada a mais só repassaria chamadas neste protótipo.
- **Convenção REST nas rotas:** `GET /recurso`, `GET /recurso/novo`, `POST /recurso`, `GET /recurso/:id`, `GET /recurso/:id/editar`, `PUT /recurso/:id` e `DELETE /recurso/:id`. Os formulários enviam `PUT` e `DELETE` com `?_method=` (method-override). Ações de domínio que não são CRUD usam `POST` com verbo na URL: `/pedidos/:id/cancelar` e `/pedidos/:id/confirmar`.
- **Trade-off:** sem API REST nem front-end separado. Para um protótipo acadêmico isso reduz bastante a complexidade, mas a interface depende de recarregar a página.

### Modelos UML

Os diagramas finais e a evolução entre as sprints estão em [`docs/uml/README.md`](docs/uml/README.md).

| Diagrama de Classes | Diagrama de Estados do Pedido |
| :---: | :---: |
| <img src="https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/classes.puml" alt="Diagrama de Classes" width="420px"> | <img src="https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/estados-pedido.puml" alt="Diagrama de Estados" width="420px"> |
| **Diagrama de Componentes** | **Diagrama de Casos de Uso** |
| <img src="https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/componentes.puml" alt="Diagrama de Componentes" width="420px"> | <img src="https://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/guilhermevaladares7/aluguel-automoveis/main/docs/uml/sprint-3/casos-de-uso.puml" alt="Diagrama de Casos de Uso" width="420px"> |

---

## 🔧 Instalação e Execução

### Pré-requisitos

* **Node.js:** versão **20** ou superior (inclui o `npm`)
* **MongoDB:** uma das opções:
  * **MongoDB Community Server** instalado localmente, **ou**
  * **Docker** (usando o `docker-compose.yml` do projeto), **ou**
  * um cluster gratuito no **MongoDB Atlas**
* **Git**

---

### 🔑 Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` na raiz do projeto e ajuste se precisar:

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `PORT` | Porta onde a aplicação será executada. | `3000` |
| `MONGODB_URI` | URL de conexão com o MongoDB. | `mongodb://127.0.0.1:27017/aluguel-automoveis` |
| `SESSION_SECRET` | Segredo usado para assinar o cookie de sessão. | `troque-por-um-segredo-qualquer` |

Todas têm valor padrão. Se o `.env` não existir, a aplicação usa os valores do exemplo acima.

---

### 📦 Instalação de Dependências

```bash
git clone https://github.com/guilhermevaladares7/aluguel-automoveis.git
cd aluguel-automoveis
npm install
```

---

### 💾 Inicialização do Banco de Dados (MongoDB)

**Opção 1 — Docker (recomendado):**

```bash
docker compose up -d
```

Sobe um MongoDB 7 em `localhost:27017`, com os dados persistidos no volume `dados-mongo`.

**Opção 2 — MongoDB instalado localmente:** basta o serviço estar rodando na porta padrão `27017`.

**Opção 3 — MongoDB Atlas:** crie um cluster gratuito, copie a *connection string* e coloque em `MONGODB_URI` no `.env`.

Não há migrações: as coleções e os índices únicos (CPF, RG, CNPJ, e-mail, placa, matrícula) são criados automaticamente pelo Mongoose.

---

### 🌱 Dados de Exemplo

```bash
npm run seed
```

O script `scripts/seed.js` **apaga os dados atuais** e cria:

| Tipo | Dados |
| :--- | :--- |
| Clientes | Ana Souza (2 vínculos), Bruno Lima (1 vínculo), Carla Mendes (3 vínculos) |
| Agentes | Locadora Rápida S.A. (Empresa), Banco Horizonte (Banco) |
| Automóveis | Onix e HB20 (da locadora), Corolla (do banco), Kwid (da cliente Ana) |
| Pedidos | Um pedido em cada status: em análise, aprovado, reprovado, cancelado e contrato em execução |
| Contrato | Um contrato de crédito do Banco Horizonte para o pedido em execução |

**Usuários de teste** (senha **`123456`** para todos):

| E-mail | Perfil |
| :--- | :--- |
| `ana@email.com` | Cliente |
| `bruno@email.com` | Cliente |
| `carla@email.com` | Cliente |
| `locadora@email.com` | Agente — Empresa |
| `banco@email.com` | Agente — Banco |

---

### ⚡ Como Executar a Aplicação

```bash
npm start
```

🚀 *A aplicação estará disponível em **http://localhost:3000**.*

Para desenvolvimento, com reinício automático a cada alteração:

```bash
npm run dev
```

---

## 🚀 Deploy

O projeto não foi publicado. Para colocá-lo em produção, por exemplo no Render ou no Railway com MongoDB Atlas:

1. Configure as variáveis `MONGODB_URI` (do Atlas), `SESSION_SECRET` (um valor longo e aleatório) e `PORT`, se o provedor exigir.
2. Use `npm install` como comando de build e `npm start` como comando de execução.

---

## 📂 Estrutura de Pastas

```
.
├── .env.example                 # 🧩 Variáveis de ambiente necessárias (sem valores sensíveis)
├── .gitignore                   # 🧹 Ignora node_modules e .env
├── docker-compose.yml           # 🐳 MongoDB local (opcional)
├── package.json                 # 📦 Dependências e scripts (start, dev, seed, test)
├── README.md                    # 📘 Este documento
├── LICENSE                      # ⚖️ Licença MIT
│
├── docs/                        # 📚 Documentação
│   ├── historias-de-usuario.md  # 📝 Histórias de usuário com critérios de aceitação
│   ├── img/logo.svg             # 🖼️ Logo do projeto
│   ├── img/telas/               # 📸 Capturas de tela usadas no README
│   └── uml/                     # 📐 Diagramas PlantUML por sprint
│       ├── README.md            # 🔄 Evolução dos modelos entre as sprints
│       ├── sprint-1/            # Casos de uso, classes e pacotes (modelo inicial)
│       ├── sprint-2/            # Revisados + componentes
│       └── sprint-3/            # Finais + estados do pedido
│
├── scripts/
│   └── seed.js                  # 🌱 Popula o banco com dados de exemplo
│
├── tests/
│   └── models.test.js           # 🧪 Testes das regras de negócio dos models
│
└── src/
    ├── server.js                # 🚀 Ponto de entrada: conecta ao MongoDB e sobe o servidor
    ├── app.js                   # ⚙️ Configura o Express (views, sessão, middlewares, rotas)
    ├── config/
    │   └── database.js          # 🔌 Conexão com o MongoDB (Mongoose)
    ├── models/                  # 🧬 MODEL: schemas, validações e regras de negócio
    │   ├── Usuario.js           #    Base de Cliente e Agente (discriminator "perfil")
    │   ├── Cliente.js           #    CPF, RG, profissão, endereço, até 3 empregos
    │   ├── Agente.js            #    CNPJ, endereço, tipo EMPRESA/BANCO
    │   ├── Endereco.js          #    Subdocumento de endereço
    │   ├── Automovel.js         #    Automóvel e proprietário
    │   ├── Pedido.js            #    Pedido, avaliação embutida e ciclo de status
    │   ├── ContratoCredito.js   #    Contrato de crédito concedido por banco
    │   └── index.js             #    Registra e exporta todos os models
    ├── controllers/             # 🎮 CONTROLLER: recebe a requisição e chama models/views
    ├── services/                # 🧩 Casos de uso com vários objetos (conceder contrato, cancelar pedido)
    ├── routes/                  # 🛣️ URL + método HTTP → controller (com permissões)
    ├── middlewares/             # 🛡️ Autenticação, perfis, mensagens e validação de ID
    ├── views/                   # 🖼️ VIEW: templates EJS por recurso + partials
    ├── utils/                   # 🛠️ Formatação, erros e funções de texto
    └── public/css/style.css     # 🎨 Estilos
```

---

## 🎥 Demonstração

### 🌐 Aplicação Web — Principais fluxos

1. **Cliente:** cadastra-se em `/clientes/novo` → abre **Automóveis** → **Solicitar aluguel** → informa o período → o pedido aparece **Em análise** em **Meus pedidos**.
2. **Agente:** entra como `locadora@email.com` → **Pendentes** → **Avaliar** → vê a renda do cliente → escolhe o parecer e escreve a justificativa → o status muda para **Aprovado** ou **Reprovado**.
3. **Banco:** entra como `banco@email.com` → abre um pedido **Aprovado** → **Conceder crédito** → informa valor e prazo → o contrato aparece no pedido e em **Contratos**.
4. **Cliente:** abre o pedido aprovado → **Confirmar execução do contrato** → o status muda para **Contrato em execução**.

### 📸 Telas do sistema

*Capturas feitas com os dados do `npm run seed`.*

| Painel do agente (banco) | Vitrine de automóveis |
| :---: | :---: |
| <img src="docs/img/telas/01-painel-banco.png" alt="Painel do banco com totais por status" width="420px"> | <img src="docs/img/telas/02-automoveis.png" alt="Automóveis em cards" width="420px"> |
| **Pedidos pendentes (agente)** | **Avaliação financeira** |
| <img src="docs/img/telas/03-pendentes.png" alt="Pedidos pendentes com renda do cliente" width="420px"> | <img src="docs/img/telas/04-avaliacao.jpg" alt="Formulário de avaliação financeira" width="420px"> |
| **Histórico do pedido (linha do tempo)** | **Avaliação e contrato de crédito no pedido** |
| <img src="docs/img/telas/05-historico-pedido.jpg" alt="Linha do tempo do pedido" width="420px"> | <img src="docs/img/telas/06-avaliacao-e-contrato.jpg" alt="Avaliação e contrato de crédito" width="420px"> |
| **Todos os pedidos (agente)** | **Meus pedidos (cliente)** |
| <img src="docs/img/telas/07-pedidos-agente.png" alt="Lista de pedidos com filtro por status" width="420px"> | <img src="docs/img/telas/08-meus-pedidos-cliente.png" alt="Pedidos da cliente" width="420px"> |
| **Clientes (agente)** | **Cadastro da cliente com vínculos** |
| <img src="docs/img/telas/09-clientes.png" alt="Lista de clientes com renda total" width="420px"> | <img src="docs/img/telas/10-cliente-detalhes.png" alt="Detalhes da cliente e vínculos empregatícios" width="420px"> |

### 🗺️ Mapa de rotas

| Método | Rota | Perfil | Ação |
| :--- | :--- | :--- | :--- |
| GET/POST | `/login` | Público | Formulário e autenticação |
| POST | `/logout` | Logado | Encerra a sessão |
| GET/POST | `/clientes/novo`, `/clientes` | Público | Cadastro de cliente |
| GET | `/clientes` | Agente | Lista de clientes |
| GET | `/clientes/:id` | Agente ou o próprio cliente | Detalhes |
| GET · PUT | `/clientes/:id/editar` · `/clientes/:id` | Próprio cliente | Edição |
| DELETE | `/clientes/:id` | Próprio cliente | Exclusão |
| GET/POST | `/agentes/novo`, `/agentes` | Público | Cadastro de agente |
| GET | `/agentes`, `/agentes/:id` | Agente | Lista e detalhes |
| GET · PUT · DELETE | `/agentes/:id/editar` · `/agentes/:id` | Próprio agente | Edição e exclusão |
| GET | `/automoveis`, `/automoveis/:id` | Logado | Lista e detalhes |
| GET · POST · PUT · DELETE | `/automoveis/novo` · `/automoveis` · `/automoveis/:id/editar` · `/automoveis/:id` | Agente | Cadastro, edição e exclusão |
| GET | `/pedidos?status=` | Cliente (os seus) ou Agente (todos) | Histórico com filtro |
| GET · POST · PUT | `/pedidos/novo` · `/pedidos` · `/pedidos/:id/editar` · `/pedidos/:id` | Cliente | Criação e edição |
| POST | `/pedidos/:id/cancelar` · `/pedidos/:id/confirmar` | Cliente dono | Cancelar e confirmar execução |
| GET | `/avaliacoes` | Agente | Pedidos pendentes |
| GET/POST | `/avaliacoes/:id` | Agente | Registrar avaliação financeira |
| GET | `/contratos` | Banco | Contratos concedidos |
| GET · POST · PUT · DELETE | `/contratos/novo/:pedidoId` · `/contratos/:id/editar` · `/contratos/:id` | Banco | Conceder, editar e excluir |

### 💻 Exemplo de saída no terminal

```text
$ npm run seed
Conectado a mongodb://127.0.0.1:27017/aluguel-automoveis
Banco populado com sucesso!
Usuários de teste (senha 123456):
  Clientes: ana@email.com, bruno@email.com, carla@email.com
  Agente empresa: locadora@email.com
  Agente banco: banco@email.com

$ npm start
MongoDB conectado em 127.0.0.1/aluguel-automoveis
Servidor rodando em http://localhost:3000
```

---

## 🧪 Testes

### Testes unitários das regras de negócio

```bash
npm test
```

*Ferramenta utilizada: `node:test`, nativo do Node.js, sem dependências extras.*

Os 16 testes em `tests/models.test.js` validam os models e serviços **sem precisar do MongoDB**: limite de 3 vínculos, normalização de CPF e placa, tipo do agente, período do pedido, transições de status (avaliar, cancelar, confirmar execução), "pedido cancelado não pode ser aprovado nem executado", "apenas agentes avaliam", "apenas bancos concedem crédito" e o registro do histórico de status.

### Testes manuais

O roteiro da seção [Demonstração](#-demonstração), executado com os dados do `npm run seed`, cobre os fluxos completos com o banco de dados.

---

## ✅ Funcionalidades Implementadas e Pendências

| Requisito | Situação |
| :--- | :--- |
| Aplicação web em MVC com MongoDB | ✅ Implementado |
| Perfis Cliente e Agente com acesso por cadastro prévio | ✅ Implementado |
| CRUD de clientes (até 3 vínculos de emprego/rendimento) | ✅ Implementado |
| CRUD de automóveis com proprietário (cliente, empresa ou banco) | ✅ Implementado |
| CRUD de agentes (empresa ou banco) | ✅ Implementado |
| Pedidos: criar, consultar, editar, cancelar e histórico/status | ✅ Implementado (histórico completo em linha do tempo) |
| Avaliação financeira por agentes com atualização de status | ✅ Implementado |
| Contrato de crédito associado a pedido e concedido por banco | ✅ Implementado |
| Modelos UML por sprint e README conforme o template | ✅ Implementado |
| Dados de exemplo (`npm run seed`) | ✅ Implementado |
| Painel administrativo | ➖ Não implementado (opcional no enunciado) |

**Limitações conhecidas:**

- Não há recuperação de senha nem confirmação de e-mail.
- O CPF e o CNPJ são validados só pela quantidade de dígitos, sem cálculo dos dígitos verificadores.
- Um cliente edita e exclui apenas o próprio cadastro, e um agente só consulta os clientes. Não existe um perfil administrador que gerencie todos os usuários.
- O valor do aluguel não é calculado: o contrato de crédito registra o valor financiado informado pelo banco.
- Os testes automatizados cobrem as regras dos models. Os fluxos que dependem do banco de dados são verificados manualmente com o roteiro da seção Demonstração.

---

## 🔗 Documentações utilizadas

* 📖 **Runtime:** [Documentação oficial do **Node.js**](https://nodejs.org/docs/latest/api/)
* 📖 **Framework:** [Guia do **Express**](https://expressjs.com/pt-br/)
* 📖 **ODM:** [Documentação do **Mongoose**](https://mongoosejs.com/docs/guide.html) (em especial [Discriminators](https://mongoosejs.com/docs/discriminators.html) e [Validation](https://mongoosejs.com/docs/validation.html))
* 📖 **Banco de dados:** [Manual do **MongoDB**](https://www.mongodb.com/docs/manual/)
* 📖 **Templates:** [Documentação do **EJS**](https://ejs.co/#docs)
* 📖 **Modelagem:** [Guia de referência do **PlantUML**](https://plantuml.com/pt/)
* 📖 **Guia de estilo:** [**Conventional Commits**](https://www.conventionalcommits.org/pt-br/v1.0.0/)

---

## 👥 Autores

| 👤 Nome | :octocat: GitHub |
|---------|-----------------|
| Guilherme Ferreira Valadares | <div align="center"><a href="https://github.com/guilhermevaladares7"><img src="https://joaopauloaramuni.github.io/image/github6.png" width="50px" height="50px"></a></div> |

---

## 🤝 Contribuição

1. Faça um `fork` do projeto.
2. Crie uma branch para sua feature (`git checkout -b feature/minha-feature`).
3. Faça commit das suas mudanças (`git commit -m 'feat: adiciona nova funcionalidade X'`), **seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/)**.
4. Faça o `push` para a branch (`git push origin feature/minha-feature`).
5. Abra um **Pull Request**.

---

## 🙏 Agradecimentos

* [**Engenharia de Software PUC Minas**](https://www.instagram.com/engsoftwarepucminas/) — pelo apoio institucional e pela estrutura acadêmica.
* [**Prof. Dr. João Paulo Aramuni**](https://github.com/joaopauloaramuni) — pelo template de README usado neste projeto.

---

## 📄 Licença

Este projeto é distribuído sob a **[Licença MIT](LICENSE)**.

---
