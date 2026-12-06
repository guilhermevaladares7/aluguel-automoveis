const ContratoCredito = require('../models/ContratoCredito');
const Pedido = require('../models/Pedido');
const { concederContrato } = require('../services/contratoService');
const { mensagemDeErro } = require('../utils/erros');
const { negarAcesso } = require('../middlewares/autenticacao');

function naoEncontrado(res, titulo) {
  res.status(404).render('erro', {
    titulo: titulo,
    mensagem: 'O registro solicitado não existe.'
  });
}

function renderizarFormulario(res, status, opcoes) {
  res.status(status).render('contratos/form', {
    contrato: opcoes.contrato,
    pedido: opcoes.pedido,
    edicao: opcoes.edicao,
    erro: opcoes.erro,
    rotulosSituacao: ContratoCredito.ROTULOS_SITUACAO
  });
}

async function buscarContratoDoBanco(req, res) {
  const contrato = await ContratoCredito.findById(req.params.id).populate({
    path: 'pedido',
    populate: [{ path: 'cliente' }, { path: 'automovel' }]
  });

  if (!contrato) {
    naoEncontrado(res, 'Contrato não encontrado');
    return null;
  }
  if (!contrato.pertenceAo(req.usuario)) {
    negarAcesso(res);
    return null;
  }
  return contrato;
}

async function listar(req, res) {
  const contratos = await ContratoCredito.find({ banco: req.usuario._id })
    .populate({ path: 'pedido', populate: [{ path: 'cliente' }, { path: 'automovel' }] })
    .sort({ dataConcessao: -1 });

  res.render('contratos/index', { contratos: contratos });
}

async function novo(req, res) {
  const pedido = await Pedido.findById(req.params.pedidoId).populate('cliente').populate('automovel');
  if (!pedido) {
    return naoEncontrado(res, 'Pedido não encontrado');
  }

  if (!pedido.podeReceberContrato()) {
    req.definirMensagem('erro', 'Contratos de crédito só podem ser associados a pedidos aprovados ou em execução');
    return res.redirect('/pedidos/' + pedido._id);
  }

  const jaExiste = await ContratoCredito.exists({ pedido: pedido._id });
  if (jaExiste) {
    req.definirMensagem('erro', 'Este pedido já possui um contrato de crédito');
    return res.redirect('/pedidos/' + pedido._id);
  }

  renderizarFormulario(res, 200, { contrato: {}, pedido: pedido, edicao: false, erro: null });
}

async function criar(req, res) {
  const pedido = await Pedido.findById(req.params.pedidoId).populate('cliente').populate('automovel');
  if (!pedido) {
    return naoEncontrado(res, 'Pedido não encontrado');
  }

  const dados = {
    valorFinanciado: req.body.valorFinanciado,
    prazoMeses: req.body.prazoMeses
  };

  try {
    await concederContrato(pedido, req.usuario, dados);
    req.definirMensagem('sucesso', 'Contrato de crédito concedido com sucesso!');
    res.redirect('/pedidos/' + pedido._id);
  } catch (erro) {
    renderizarFormulario(res, 422, { contrato: dados, pedido: pedido, edicao: false, erro: mensagemDeErro(erro) });
  }
}

async function editar(req, res) {
  const contrato = await buscarContratoDoBanco(req, res);
  if (!contrato) {
    return;
  }
  renderizarFormulario(res, 200, { contrato: contrato, pedido: contrato.pedido, edicao: true, erro: null });
}

async function atualizar(req, res) {
  const contrato = await buscarContratoDoBanco(req, res);
  if (!contrato) {
    return;
  }

  contrato.valorFinanciado = req.body.valorFinanciado;
  contrato.prazoMeses = req.body.prazoMeses;
  contrato.situacao = req.body.situacao;

  try {
    await contrato.save();
    req.definirMensagem('sucesso', 'Contrato atualizado com sucesso!');
    res.redirect('/contratos');
  } catch (erro) {
    renderizarFormulario(res, 422, { contrato: contrato, pedido: contrato.pedido, edicao: true, erro: mensagemDeErro(erro) });
  }
}

async function excluir(req, res) {
  const contrato = await buscarContratoDoBanco(req, res);
  if (!contrato) {
    return;
  }

  await contrato.deleteOne();
  req.definirMensagem('sucesso', 'Contrato excluído.');
  res.redirect('/contratos');
}

module.exports = { listar, novo, criar, editar, atualizar, excluir };
