const Pedido = require('../models/Pedido');
const Automovel = require('../models/Automovel');
const ContratoCredito = require('../models/ContratoCredito');
const { cancelarPedido } = require('../services/pedidoService');
const { mensagemDeErro } = require('../utils/erros');
const { negarAcesso } = require('../middlewares/autenticacao');

function converterData(texto) {
  if (!texto) {
    return null;
  }
  return new Date(texto);
}

async function renderizarFormulario(res, status, opcoes) {
  const automoveis = await Automovel.find().sort({ marca: 1, modelo: 1 });
  res.status(status).render('pedidos/form', {
    pedido: opcoes.pedido,
    edicao: opcoes.edicao,
    erro: opcoes.erro,
    automoveis: automoveis
  });
}

function naoEncontrado(res) {
  res.status(404).render('erro', {
    titulo: 'Pedido não encontrado',
    mensagem: 'O pedido solicitado não existe.'
  });
}

async function buscarPedidoDoCliente(req, res) {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) {
    naoEncontrado(res);
    return null;
  }
  if (!pedido.pertenceAo(req.usuario)) {
    negarAcesso(res);
    return null;
  }
  return pedido;
}

async function listar(req, res) {
  const filtro = {};
  let statusSelecionado = '';

  if (req.usuario.ehCliente()) {
    filtro.cliente = req.usuario._id;
  }

  if (req.query.status && Pedido.STATUS[req.query.status]) {
    filtro.status = req.query.status;
    statusSelecionado = req.query.status;
  }

  const pedidos = await Pedido.find(filtro)
    .populate('cliente')
    .populate('automovel')
    .sort({ dataCriacao: -1 });

  res.render('pedidos/index', {
    pedidos: pedidos,
    statusSelecionado: statusSelecionado,
    rotulosStatus: Pedido.ROTULOS_STATUS
  });
}

async function detalhar(req, res) {
  const pedido = await Pedido.findById(req.params.id)
    .populate('cliente')
    .populate('automovel')
    .populate('agente')
    .populate('historico.usuario');

  if (!pedido) {
    return naoEncontrado(res);
  }

  if (req.usuario.ehCliente() && !pedido.pertenceAo(req.usuario)) {
    return negarAcesso(res);
  }

  const contrato = await ContratoCredito.findOne({ pedido: pedido._id }).populate('banco');

  res.render('pedidos/show', { pedido: pedido, contrato: contrato, rotulosStatus: Pedido.ROTULOS_STATUS });
}

async function novo(req, res) {
  const pedido = { automovel: req.query.automovel || '' };
  await renderizarFormulario(res, 200, { pedido: pedido, edicao: false, erro: null });
}

async function criar(req, res) {
  const pedido = new Pedido({
    cliente: req.usuario._id,
    automovel: req.body.automovel || null,
    dataInicio: converterData(req.body.dataInicio),
    dataFim: converterData(req.body.dataFim)
  });

  try {
    await pedido.validarReserva();
    await pedido.save();

    req.definirMensagem('sucesso', 'Pedido criado! Ele está em análise.');
    res.redirect('/pedidos/' + pedido._id);
  } catch (erro) {
    await renderizarFormulario(res, 422, { pedido: pedido, edicao: false, erro: mensagemDeErro(erro) });
  }
}

async function editar(req, res) {
  const pedido = await buscarPedidoDoCliente(req, res);
  if (!pedido) {
    return;
  }

  if (!pedido.podeSerEditado()) {
    req.definirMensagem('erro', 'Somente pedidos em análise podem ser editados');
    return res.redirect('/pedidos/' + pedido._id);
  }

  await renderizarFormulario(res, 200, { pedido: pedido, edicao: true, erro: null });
}

async function atualizar(req, res) {
  const pedido = await buscarPedidoDoCliente(req, res);
  if (!pedido) {
    return;
  }

  if (!pedido.podeSerEditado()) {
    req.definirMensagem('erro', 'Somente pedidos em análise podem ser editados');
    return res.redirect('/pedidos/' + pedido._id);
  }

  pedido.automovel = req.body.automovel || null;
  pedido.dataInicio = converterData(req.body.dataInicio);
  pedido.dataFim = converterData(req.body.dataFim);
  pedido.registrarEvento('Pedido editado pelo cliente', req.usuario);

  try {
    await pedido.validarReserva();
    await pedido.save();

    req.definirMensagem('sucesso', 'Pedido atualizado com sucesso!');
    res.redirect('/pedidos/' + pedido._id);
  } catch (erro) {
    await renderizarFormulario(res, 422, { pedido: pedido, edicao: true, erro: mensagemDeErro(erro) });
  }
}

async function cancelar(req, res) {
  const pedido = await buscarPedidoDoCliente(req, res);
  if (!pedido) {
    return;
  }

  try {
    await cancelarPedido(pedido, req.usuario);
    req.definirMensagem('sucesso', 'Pedido cancelado.');
  } catch (erro) {
    req.definirMensagem('erro', mensagemDeErro(erro));
  }

  res.redirect('/pedidos/' + pedido._id);
}

async function confirmarExecucao(req, res) {
  const pedido = await buscarPedidoDoCliente(req, res);
  if (!pedido) {
    return;
  }

  try {
    pedido.confirmarExecucao(req.usuario);
    await pedido.save();
    req.definirMensagem('sucesso', 'Contrato confirmado! O pedido está em execução.');
  } catch (erro) {
    req.definirMensagem('erro', mensagemDeErro(erro));
  }

  res.redirect('/pedidos/' + pedido._id);
}

module.exports = {
  listar,
  detalhar,
  novo,
  criar,
  editar,
  atualizar,
  cancelar,
  confirmarExecucao
};
