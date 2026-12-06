const test = require('node:test');
const assert = require('node:assert');
const { Cliente, Agente, Automovel, Pedido, ContratoCredito } = require('../src/models');
const { concederContrato } = require('../src/services/contratoService');

function novoCliente(empregos) {
  return new Cliente({
    nome: 'Cliente Teste',
    email: 'cliente@teste.com',
    senha: 'hash',
    cpf: '123.456.789-01',
    rg: 'MG-1',
    profissao: 'Analista',
    endereco: { logradouro: 'Rua A, 1', cidade: 'Belo Horizonte', uf: 'mg' },
    empregos: empregos
  });
}

function novoAgente(tipo) {
  return new Agente({
    nome: 'Agente Teste',
    email: 'agente@teste.com',
    senha: 'hash',
    cnpj: '11.222.333/0001-44',
    tipo: tipo,
    endereco: { logradouro: 'Av B, 2', cidade: 'Belo Horizonte', uf: 'MG' }
  });
}

function novoPedido(status) {
  return new Pedido({
    cliente: novoCliente([])._id,
    automovel: novoCliente([])._id,
    dataInicio: new Date('2030-01-10'),
    dataFim: new Date('2030-01-15'),
    status: status
  });
}

test('cliente aceita até três vínculos empregatícios', async () => {
  const cliente = novoCliente([
    { entidade: 'A', rendimento: 1000 },
    { entidade: 'B', rendimento: 2000 },
    { entidade: 'C', rendimento: 3000 }
  ]);
  await cliente.validate();
  assert.strictEqual(cliente.rendaTotal(), 6000);
});

test('cliente com quatro vínculos é rejeitado', async () => {
  const cliente = novoCliente([
    { entidade: 'A', rendimento: 1 },
    { entidade: 'B', rendimento: 1 },
    { entidade: 'C', rendimento: 1 },
    { entidade: 'D', rendimento: 1 }
  ]);
  await assert.rejects(cliente.validate(), /no máximo 3 vínculos/);
});

test('CPF é salvo só com dígitos e UF em maiúsculas', () => {
  const cliente = novoCliente([]);
  assert.strictEqual(cliente.cpf, '12345678901');
  assert.strictEqual(cliente.endereco.uf, 'MG');
  assert.strictEqual(cliente.perfil, 'CLIENTE');
});

test('agente precisa ser empresa ou banco', async () => {
  const agente = novoAgente('COOPERATIVA');
  await assert.rejects(agente.validate(), /Empresa ou Banco/);
  assert.strictEqual(novoAgente('BANCO').ehBanco(), true);
  assert.strictEqual(novoAgente('EMPRESA').ehBanco(), false);
});

test('placa é normalizada e validada', async () => {
  const automovel = new Automovel({ placa: 'abc-1d23' });
  assert.strictEqual(automovel.placa, 'ABC1D23');
  const invalido = new Automovel({ placa: '12ABCDE' });
  await assert.rejects(invalido.validate(), /Placa inválida/);
});

test('data de término deve ser posterior à de início', async () => {
  const pedido = novoPedido('EM_ANALISE');
  pedido.dataFim = new Date('2030-01-01');
  await assert.rejects(pedido.validate(), /posterior à data de início/);
});

test('pedido novo começa em análise', () => {
  const pedido = novoPedido(undefined);
  assert.strictEqual(pedido.status, 'EM_ANALISE');
  assert.strictEqual(pedido.quantidadeDeDias(), 5);
});

test('reprovação registra agente, data e parecer', async () => {
  const pedido = novoPedido('EM_ANALISE');
  const agente = novoAgente('EMPRESA');
  await pedido.avaliar(agente, 'REPROVADO', 'Renda insuficiente');
  assert.strictEqual(pedido.status, 'REPROVADO');
  assert.ok(pedido.agente.equals(agente._id));
  assert.ok(pedido.avaliacao.agente.equals(agente._id));
  assert.ok(pedido.avaliacao.data instanceof Date);
});

test('apenas agentes podem avaliar', async () => {
  const pedido = novoPedido('EM_ANALISE');
  await assert.rejects(pedido.avaliar(novoCliente([]), 'APROVADO', 'ok'), /Apenas agentes/);
});

test('pedido cancelado não pode ser aprovado nem executado', async () => {
  const pedido = novoPedido('EM_ANALISE');
  pedido.cancelar(novoCliente([]));
  assert.strictEqual(pedido.status, 'CANCELADO');
  await assert.rejects(pedido.avaliar(novoAgente('BANCO'), 'APROVADO', 'ok'), /cancelado não pode ser avaliado/);
  assert.throws(() => pedido.confirmarExecucao(novoCliente([])), /cancelado não pode ser colocado em execução/);
});

test('só pedidos aprovados vão para execução', () => {
  const emAnalise = novoPedido('EM_ANALISE');
  assert.throws(() => emAnalise.confirmarExecucao(novoCliente([])), /Somente pedidos aprovados/);

  const aprovado = novoPedido('APROVADO');
  aprovado.confirmarExecucao(novoCliente([]));
  assert.strictEqual(aprovado.status, 'CONTRATO_EM_EXECUCAO');
});

test('pedido reprovado não pode ser cancelado', () => {
  const pedido = novoPedido('REPROVADO');
  assert.throws(() => pedido.cancelar(novoCliente([])), /em análise ou aprovados/);
});

test('contrato de crédito só é concedido por banco', async () => {
  const pedido = novoPedido('APROVADO');
  await assert.rejects(
    concederContrato(pedido, novoAgente('EMPRESA'), { valorFinanciado: 1000, prazoMeses: 10 }),
    /Apenas agentes do tipo banco/
  );
});

test('contrato só para pedido aprovado ou em execução', async () => {
  const pedido = novoPedido('EM_ANALISE');
  await assert.rejects(
    concederContrato(pedido, novoAgente('BANCO'), { valorFinanciado: 1000, prazoMeses: 10 }),
    /pedidos aprovados ou em execução/
  );
});

test('parcela do contrato é o valor dividido pelo prazo', () => {
  const contrato = new ContratoCredito({ valorFinanciado: 1200, prazoMeses: 12 });
  assert.strictEqual(contrato.valorParcela(), 100);
});

test('cada mudança de status entra no histórico com quem fez e quando', async () => {
  const cliente = novoCliente([]);
  const agente = novoAgente('EMPRESA');
  const pedido = novoPedido('EM_ANALISE');
  pedido.cliente = cliente._id;
  await pedido.validate(['dataFim']);
  await pedido.avaliar(agente, 'REPROVADO', 'Renda insuficiente');
  assert.strictEqual(pedido.historico.length, 2);
  assert.strictEqual(pedido.historico[0].status, 'EM_ANALISE');
  assert.ok(pedido.historico[0].usuario.equals(cliente._id));
  assert.strictEqual(pedido.historico[1].status, 'REPROVADO');
  assert.ok(pedido.historico[1].usuario.equals(agente._id));
  assert.ok(pedido.historico[1].data instanceof Date);
});
