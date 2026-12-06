const Usuario = require('../models/Usuario');
const Pedido = require('../models/Pedido');
const Automovel = require('../models/Automovel');
const Cliente = require('../models/Cliente');
const ContratoCredito = require('../models/ContratoCredito');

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
    resumo.pedidos = await Pedido.contarPorStatus({ cliente: req.usuario._id });
  } else {
    resumo.pedidos = await Pedido.contarPorStatus({});
    resumo.automoveis = await Automovel.countDocuments();
    resumo.clientes = await Cliente.countDocuments();
    if (req.usuario.ehBanco()) {
      resumo.contratos = await ContratoCredito.resumoDoBanco(req.usuario._id);
    }
  }

  res.render('inicio', { resumo: resumo, rotulosStatus: Pedido.ROTULOS_STATUS });
}

module.exports = { mostrarLogin, login, logout, inicio };
