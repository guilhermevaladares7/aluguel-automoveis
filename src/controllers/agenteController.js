const Agente = require('../models/Agente');
const { mensagemDeErro } = require('../utils/erros');
const { negarAcesso } = require('../middlewares/autenticacao');

function dadosDoFormulario(body) {
  return {
    nome: body.nome,
    email: body.email,
    cnpj: body.cnpj,
    tipo: body.tipo,
    endereco: {
      logradouro: body.logradouro,
      bairro: body.bairro,
      cidade: body.cidade,
      uf: body.uf,
      cep: body.cep
    }
  };
}

function renderizarFormulario(res, status, opcoes) {
  res.status(status).render('agentes/form', {
    agente: opcoes.agente,
    edicao: opcoes.edicao,
    erro: opcoes.erro
  });
}

function ehOProprioAgente(req, agente) {
  return req.usuario._id.equals(agente._id);
}

function naoEncontrado(res) {
  res.status(404).render('erro', {
    titulo: 'Agente não encontrado',
    mensagem: 'O agente solicitado não existe.'
  });
}

function novo(req, res) {
  if (req.usuario) {
    return res.redirect('/');
  }
  renderizarFormulario(res, 200, { agente: {}, edicao: false, erro: null });
}

async function criar(req, res) {
  if (req.usuario) {
    return res.redirect('/');
  }

  const dados = dadosDoFormulario(req.body);

  try {
    const agente = new Agente(dados);
    await agente.definirSenha(req.body.senha);
    await agente.save();

    req.session.usuarioId = agente._id.toString();
    req.definirMensagem('sucesso', 'Cadastro de agente realizado com sucesso!');
    res.redirect('/');
  } catch (erro) {
    renderizarFormulario(res, 422, { agente: dados, edicao: false, erro: mensagemDeErro(erro) });
  }
}

async function listar(req, res) {
  const agentes = await Agente.find().sort({ nome: 1 });
  res.render('agentes/index', { agentes: agentes });
}

async function detalhar(req, res) {
  const agente = await Agente.findById(req.params.id);
  if (!agente) {
    return naoEncontrado(res);
  }
  res.render('agentes/show', { agente: agente });
}

async function editar(req, res) {
  const agente = await Agente.findById(req.params.id);
  if (!agente) {
    return naoEncontrado(res);
  }

  if (!ehOProprioAgente(req, agente)) {
    return negarAcesso(res);
  }

  renderizarFormulario(res, 200, { agente: agente, edicao: true, erro: null });
}

async function atualizar(req, res) {
  const agente = await Agente.findById(req.params.id);
  if (!agente) {
    return naoEncontrado(res);
  }

  if (!ehOProprioAgente(req, agente)) {
    return negarAcesso(res);
  }

  const dados = dadosDoFormulario(req.body);

  try {
    agente.set(dados);
    if (req.body.senha) {
      await agente.definirSenha(req.body.senha);
    }
    await agente.save();

    req.definirMensagem('sucesso', 'Dados atualizados com sucesso!');
    res.redirect('/agentes/' + agente._id);
  } catch (erro) {
    dados._id = agente._id;
    renderizarFormulario(res, 422, { agente: dados, edicao: true, erro: mensagemDeErro(erro) });
  }
}

async function excluir(req, res) {
  const agente = await Agente.findById(req.params.id);
  if (!agente) {
    return naoEncontrado(res);
  }

  if (!ehOProprioAgente(req, agente)) {
    return negarAcesso(res);
  }

  try {
    await agente.validarExclusao();
  } catch (erro) {
    req.definirMensagem('erro', mensagemDeErro(erro));
    return res.redirect('/agentes/' + agente._id);
  }

  await agente.deleteOne();

  req.session.destroy(() => {
    res.redirect('/login');
  });
}

module.exports = { novo, criar, listar, detalhar, editar, atualizar, excluir };
