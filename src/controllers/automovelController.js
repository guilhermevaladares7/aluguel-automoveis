const Automovel = require('../models/Automovel');
const Usuario = require('../models/Usuario');
const { mensagemDeErro } = require('../utils/erros');

function dadosDoFormulario(body) {
  let proprietario = body.proprietario;
  if (!proprietario) {
    proprietario = null;
  }

  return {
    matricula: body.matricula,
    placa: body.placa,
    marca: body.marca,
    modelo: body.modelo,
    ano: body.ano,
    proprietario: proprietario
  };
}

async function renderizarFormulario(res, status, opcoes) {
  const proprietarios = await Usuario.find().sort({ perfil: 1, nome: 1 });
  res.status(status).render('automoveis/form', {
    automovel: opcoes.automovel,
    edicao: opcoes.edicao,
    erro: opcoes.erro,
    proprietarios: proprietarios
  });
}

function naoEncontrado(res) {
  res.status(404).render('erro', {
    titulo: 'Automóvel não encontrado',
    mensagem: 'O automóvel solicitado não existe.'
  });
}

async function listar(req, res) {
  const automoveis = await Automovel.find().populate('proprietario').sort({ marca: 1, modelo: 1 });
  res.render('automoveis/index', { automoveis: automoveis });
}

async function detalhar(req, res) {
  const automovel = await Automovel.findById(req.params.id).populate('proprietario');
  if (!automovel) {
    return naoEncontrado(res);
  }
  res.render('automoveis/show', { automovel: automovel });
}

async function novo(req, res) {
  await renderizarFormulario(res, 200, { automovel: {}, edicao: false, erro: null });
}

async function criar(req, res) {
  const dados = dadosDoFormulario(req.body);

  try {
    const automovel = new Automovel(dados);
    await automovel.save();

    req.definirMensagem('sucesso', 'Automóvel cadastrado com sucesso!');
    res.redirect('/automoveis/' + automovel._id);
  } catch (erro) {
    await renderizarFormulario(res, 422, { automovel: dados, edicao: false, erro: mensagemDeErro(erro) });
  }
}

async function editar(req, res) {
  const automovel = await Automovel.findById(req.params.id);
  if (!automovel) {
    return naoEncontrado(res);
  }
  await renderizarFormulario(res, 200, { automovel: automovel, edicao: true, erro: null });
}

async function atualizar(req, res) {
  const automovel = await Automovel.findById(req.params.id);
  if (!automovel) {
    return naoEncontrado(res);
  }

  const dados = dadosDoFormulario(req.body);

  try {
    automovel.set(dados);
    await automovel.save();

    req.definirMensagem('sucesso', 'Automóvel atualizado com sucesso!');
    res.redirect('/automoveis/' + automovel._id);
  } catch (erro) {
    dados._id = automovel._id;
    await renderizarFormulario(res, 422, { automovel: dados, edicao: true, erro: mensagemDeErro(erro) });
  }
}

async function excluir(req, res) {
  const automovel = await Automovel.findById(req.params.id);
  if (!automovel) {
    return naoEncontrado(res);
  }

  try {
    await automovel.validarExclusao();
  } catch (erro) {
    req.definirMensagem('erro', mensagemDeErro(erro));
    return res.redirect('/automoveis/' + automovel._id);
  }

  await automovel.deleteOne();

  req.definirMensagem('sucesso', 'Automóvel excluído com sucesso!');
  res.redirect('/automoveis');
}

module.exports = { listar, detalhar, novo, criar, editar, atualizar, excluir };
