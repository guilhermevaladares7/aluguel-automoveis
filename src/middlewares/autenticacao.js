const Usuario = require('../models/Usuario');

async function carregarUsuario(req, res, next) {
  req.usuario = null;
  res.locals.usuarioLogado = null;

  if (req.session.usuarioId) {
    const usuario = await Usuario.findById(req.session.usuarioId);
    if (usuario) {
      req.usuario = usuario;
      res.locals.usuarioLogado = usuario;
    } else {
      delete req.session.usuarioId;
    }
  }

  next();
}

function exigirLogin(req, res, next) {
  if (!req.usuario) {
    req.session.mensagem = { tipo: 'erro', texto: 'Faça login para acessar o sistema' };
    return res.redirect('/login');
  }
  next();
}

function negarAcesso(res) {
  res.status(403).render('erro', {
    titulo: 'Acesso negado',
    mensagem: 'Seu perfil não tem permissão para acessar esta página.'
  });
}

function exigirCliente(req, res, next) {
  if (!req.usuario.ehCliente()) {
    return negarAcesso(res);
  }
  next();
}

function exigirAgente(req, res, next) {
  if (!req.usuario.ehAgente()) {
    return negarAcesso(res);
  }
  next();
}

function exigirBanco(req, res, next) {
  if (!req.usuario.ehAgente() || !req.usuario.ehBanco()) {
    return negarAcesso(res);
  }
  next();
}

module.exports = {
  carregarUsuario,
  exigirLogin,
  exigirCliente,
  exigirAgente,
  exigirBanco,
  negarAcesso
};
