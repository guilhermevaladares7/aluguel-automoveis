const Cliente = require('../models/Cliente');
const { mensagemDeErro } = require('../utils/erros');
const { negarAcesso } = require('../middlewares/autenticacao');

function dadosDoFormulario(body) {
  const empregos = [];
  const linhas = body.empregos || [];

  for (const linha of linhas) {
    if (linha && linha.entidade && linha.entidade.trim() !== '') {
      empregos.push({ entidade: linha.entidade, rendimento: linha.rendimento });
    }
  }

  return {
    nome: body.nome,
    email: body.email,
    cpf: body.cpf,
    rg: body.rg,
    profissao: body.profissao,
    endereco: {
      logradouro: body.logradouro,
      bairro: body.bairro,
      cidade: body.cidade,
      uf: body.uf,
      cep: body.cep
    },
    empregos: empregos
  };
}

function renderizarFormulario(res, status, opcoes) {
  res.status(status).render('clientes/form', {
    cliente: opcoes.cliente,
    edicao: opcoes.edicao,
    erro: opcoes.erro
  });
}

function ehOProprioCliente(req, cliente) {
  return req.usuario._id.equals(cliente._id);
}

function naoEncontrado(res) {
  res.status(404).render('erro', {
    titulo: 'Cliente não encontrado',
    mensagem: 'O cliente solicitado não existe.'
  });
}

function novo(req, res) {
  if (req.usuario) {
    return res.redirect('/');
  }
  renderizarFormulario(res, 200, { cliente: { empregos: [] }, edicao: false, erro: null });
}

async function criar(req, res) {
  if (req.usuario) {
    return res.redirect('/');
  }

  const dados = dadosDoFormulario(req.body);

  try {
    const cliente = new Cliente(dados);
    await cliente.definirSenha(req.body.senha);
    await cliente.save();

    req.session.usuarioId = cliente._id.toString();
    req.definirMensagem('sucesso', 'Cadastro realizado com sucesso!');
    res.redirect('/');
  } catch (erro) {
    renderizarFormulario(res, 400, { cliente: dados, edicao: false, erro: mensagemDeErro(erro) });
  }
}

async function listar(req, res) {
  const clientes = await Cliente.find().sort({ nome: 1 });
  res.render('clientes/index', { clientes: clientes });
}

async function detalhar(req, res) {
  const cliente = await Cliente.findById(req.params.id);
  if (!cliente) {
    return naoEncontrado(res);
  }

  if (!req.usuario.ehAgente() && !ehOProprioCliente(req, cliente)) {
    return negarAcesso(res);
  }

  res.render('clientes/show', { cliente: cliente });
}

async function editar(req, res) {
  const cliente = await Cliente.findById(req.params.id);
  if (!cliente) {
    return naoEncontrado(res);
  }

  if (!ehOProprioCliente(req, cliente)) {
    return negarAcesso(res);
  }

  renderizarFormulario(res, 200, { cliente: cliente, edicao: true, erro: null });
}

async function atualizar(req, res) {
  const cliente = await Cliente.findById(req.params.id);
  if (!cliente) {
    return naoEncontrado(res);
  }

  if (!ehOProprioCliente(req, cliente)) {
    return negarAcesso(res);
  }

  const dados = dadosDoFormulario(req.body);

  try {
    cliente.set(dados);
    if (req.body.senha) {
      await cliente.definirSenha(req.body.senha);
    }
    await cliente.save();

    req.definirMensagem('sucesso', 'Dados atualizados com sucesso!');
    res.redirect('/clientes/' + cliente._id);
  } catch (erro) {
    dados._id = cliente._id;
    renderizarFormulario(res, 400, { cliente: dados, edicao: true, erro: mensagemDeErro(erro) });
  }
}

async function excluir(req, res) {
  const cliente = await Cliente.findById(req.params.id);
  if (!cliente) {
    return naoEncontrado(res);
  }

  if (!ehOProprioCliente(req, cliente)) {
    return negarAcesso(res);
  }

  try {
    await cliente.validarExclusao();
  } catch (erro) {
    req.definirMensagem('erro', mensagemDeErro(erro));
    return res.redirect('/clientes/' + cliente._id);
  }

  await cliente.deleteOne();

  req.session.destroy(() => {
    res.redirect('/login');
  });
}

module.exports = { novo, criar, listar, detalhar, editar, atualizar, excluir };
