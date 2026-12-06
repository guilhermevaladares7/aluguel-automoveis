const Pedido = require('../models/Pedido');
const { mensagemDeErro } = require('../utils/erros');

async function buscarPedidoCompleto(id) {
  return Pedido.findById(id).populate('cliente').populate('automovel');
}

function naoEncontrado(res) {
  res.status(404).render('erro', {
    titulo: 'Pedido não encontrado',
    mensagem: 'O pedido solicitado não existe.'
  });
}

async function listarPendentes(req, res) {
  const pedidos = await Pedido.find({ status: Pedido.STATUS.EM_ANALISE })
    .populate('cliente')
    .populate('automovel')
    .sort({ dataCriacao: 1 });

  res.render('avaliacoes/index', { pedidos: pedidos });
}

async function formulario(req, res) {
  const pedido = await buscarPedidoCompleto(req.params.id);
  if (!pedido) {
    return naoEncontrado(res);
  }

  if (!pedido.podeSerAvaliado()) {
    req.definirMensagem('erro', 'Este pedido não está em análise e não pode ser avaliado');
    return res.redirect('/pedidos/' + pedido._id);
  }

  res.render('avaliacoes/form', { pedido: pedido, parecer: '', observacao: '', erro: null });
}

async function registrar(req, res) {
  const pedido = await buscarPedidoCompleto(req.params.id);
  if (!pedido) {
    return naoEncontrado(res);
  }

  const parecer = req.body.parecer || '';
  const observacao = req.body.observacao || '';

  try {
    await pedido.avaliar(req.usuario, parecer, observacao);
    await pedido.save();

    req.definirMensagem('sucesso', 'Avaliação registrada. Novo status: ' + pedido.rotuloStatus() + '.');
    res.redirect('/pedidos/' + pedido._id);
  } catch (erro) {
    res.status(422).render('avaliacoes/form', {
      pedido: pedido,
      parecer: parecer,
      observacao: observacao,
      erro: mensagemDeErro(erro)
    });
  }
}

module.exports = { listarPendentes, formulario, registrar };
