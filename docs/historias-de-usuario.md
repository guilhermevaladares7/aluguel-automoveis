# Histórias de Usuário

As histórias seguem o formato **Como [perfil], quero [ação], para [benefício]**, com critérios de aceitação verificáveis.

## Perfil: Visitante (não autenticado)

### HU01 — Cadastrar-se como cliente
**Como** visitante, **quero** me cadastrar como cliente informando meus dados pessoais e de renda, **para** poder solicitar aluguéis de automóveis.

Critérios de aceitação:
- Devem ser informados nome, e-mail, senha, CPF, RG, endereço e profissão.
- É possível informar de zero a três vínculos empregatícios (entidade empregadora e rendimento).
- CPF, RG e e-mail não podem se repetir no sistema.
- Após o cadastro, o usuário já fica autenticado como cliente.

### HU02 — Cadastrar-se como agente
**Como** representante de uma empresa ou banco, **quero** me cadastrar como agente, **para** analisar pedidos de aluguel.

Critérios de aceitação:
- Devem ser informados nome, e-mail, senha, CNPJ, endereço e tipo (Empresa ou Banco).
- CNPJ e e-mail não podem se repetir no sistema.

### HU03 — Entrar no sistema
**Como** usuário cadastrado, **quero** entrar com e-mail e senha, **para** acessar as funcionalidades do meu perfil.

Critérios de aceitação:
- Credenciais inválidas exibem mensagem de erro.
- Nenhuma página interna pode ser acessada sem autenticação.
- O menu exibido depende do perfil (cliente ou agente).

## Perfil: Cliente

### HU04 — Manter meus dados
**Como** cliente, **quero** consultar, editar e excluir meu cadastro, **para** manter minhas informações atualizadas.

Critérios de aceitação:
- O cliente só pode editar e excluir o próprio cadastro.
- O sistema impede mais de três vínculos empregatícios.
- Um cliente com pedidos registrados não pode ser excluído.

### HU05 — Consultar automóveis
**Como** cliente, **quero** ver a lista de automóveis cadastrados, **para** escolher qual alugar.

### HU06 — Criar pedido de aluguel
**Como** cliente, **quero** criar um pedido escolhendo o automóvel e o período, **para** solicitar o aluguel.

Critérios de aceitação:
- A data final deve ser posterior à data inicial, e a data inicial não pode estar no passado.
- O pedido é criado com status **Em análise** e com a data de criação registrada.
- O automóvel não pode estar comprometido (pedido aprovado ou em execução) no mesmo período.

### HU07 — Manter meus pedidos
**Como** cliente, **quero** consultar, editar e cancelar meus pedidos, **para** controlar minhas solicitações.

Critérios de aceitação:
- O cliente vê apenas os próprios pedidos.
- Só é possível editar pedidos **Em análise**.
- Só é possível cancelar pedidos **Em análise** ou **Aprovados**.

### HU08 — Acompanhar o status
**Como** cliente, **quero** ver o status atualizado e o parecer da avaliação dos meus pedidos, **para** saber se fui aprovado.

### HU09 — Confirmar a execução do contrato
**Como** cliente, **quero** confirmar um pedido aprovado, **para** colocar o contrato de aluguel em execução.

Critérios de aceitação:
- Só pedidos **Aprovados** podem ser confirmados; o status passa a **Contrato em execução**.
- Pedidos cancelados nunca podem ser colocados em execução.

## Perfil: Agente

### HU10 — Consultar clientes
**Como** agente, **quero** consultar os clientes e seus rendimentos, **para** embasar a análise financeira.

### HU11 — Manter meus dados de agente
**Como** agente, **quero** consultar a lista de agentes e editar ou excluir o meu cadastro.

### HU12 — Manter automóveis
**Como** agente, **quero** cadastrar, consultar, editar e excluir automóveis, **para** manter a frota disponível.

Critérios de aceitação:
- Todo automóvel tem um proprietário identificado: cliente, empresa ou banco.
- Placa e matrícula não podem se repetir.
- Automóveis com pedidos registrados não podem ser excluídos.

### HU13 — Consultar pedidos pendentes
**Como** agente, **quero** ver os pedidos com status **Em análise**, **para** avaliá-los.

### HU14 — Registrar avaliação financeira
**Como** agente, **quero** registrar um parecer (aprovado ou reprovado) com justificativa, **para** concluir a análise do pedido.

Critérios de aceitação:
- A avaliação registra o agente responsável e a data da análise.
- O status do pedido muda para **Aprovado** ou **Reprovado**.
- Pedidos cancelados não podem ser avaliados nem aprovados.

## Perfil: Agente do tipo Banco

### HU15 — Conceder contrato de crédito
**Como** agente do tipo banco, **quero** registrar um contrato de crédito associado a um pedido aprovado, **para** financiar o aluguel.

Critérios de aceitação:
- Apenas agentes do tipo **Banco** podem conceder contratos.
- O contrato registra pedido, banco, valor financiado, prazo e situação.
- Cada pedido tem no máximo um contrato.

### HU16 — Manter contratos
**Como** agente do tipo banco, **quero** consultar, editar e excluir os contratos que concedi.
