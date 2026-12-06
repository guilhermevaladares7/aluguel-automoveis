const path = require('path');
const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
const { MongoStore } = require('connect-mongo');

require('./models');
const formatacao = require('./utils/formatacao');
const { carregarUsuario } = require('./middlewares/autenticacao');
const mensagens = require('./middlewares/mensagens');
const rotas = require('./routes');

function criarApp(configuracao) {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  Object.assign(app.locals, formatacao);

  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: true }));
  app.use(methodOverride('_method'));

  app.use(session({
    secret: configuracao.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: configuracao.mongoUrl }),
    cookie: { maxAge: 1000 * 60 * 60 * 8 }
  }));

  app.use(mensagens);
  app.use(carregarUsuario);
  app.use(rotas);

  app.use((req, res) => {
    res.status(404).render('erro', {
      titulo: 'Página não encontrada',
      mensagem: 'O endereço acessado não existe.'
    });
  });

  app.use((erro, req, res, next) => {
    console.error(erro);
    res.status(500).render('erro', {
      titulo: 'Erro interno',
      mensagem: 'Ocorreu um erro inesperado. Tente novamente.'
    });
  });

  return app;
}

module.exports = criarApp;
