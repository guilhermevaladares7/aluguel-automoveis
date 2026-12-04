const Usuario = require('../models/Usuario');
const Pedido = require('../models/Pedido');

function mostrarLogin(req, res) {
  if (req.usuario) {
    return res.redirect('/');
  }
  res.render('auth/login', { email: '', erro: null });
}

async function login(req, res) {
  const email = (req.body.email || '').trim().toLowerCase();
  const senha = req.body.senha || '';

  const usuario = await Usuario.findOne({ email: email });

  let senhaCorreta = false;
  if (usuario) {
    senhaCorreta = await usuario.verificarSenha(senha);
  }

  if (!senhaCorreta) {
    return res.status(401).render('auth/login', { email: email, erro: 'E-mail ou senha inválidos' });
  }

  req.session.usuarioId = usuario._id.toString();
  req.definirMensagem('sucesso', 'Bem-vindo(a), ' + usuario.nome + '!');
  res.redirect('/');
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/login');
  });
}

async function inicio(req, res) {
  if (!req.usuario) {
    return res.redirect('/login');
  }

  const resumo = {};

  if (req.usuario.ehCliente()) {
    resumo.emAnalise = await Pedido.countDocuments({ cliente: req.usuario._id, status: Pedido.STATUS.EM_ANALISE });
    resumo.aprovados = await Pedido.countDocuments({ cliente: req.usuario._id, status: Pedido.STATUS.APROVADO });
  } else {
    resumo.pendentes = await Pedido.countDocuments({ status: Pedido.STATUS.EM_ANALISE });
  }

  res.render('inicio', { resumo: resumo });
}

module.exports = { mostrarLogin, login, logout, inicio };
