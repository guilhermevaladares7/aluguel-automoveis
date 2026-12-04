function mensagens(req, res, next) {
  res.locals.mensagem = null;

  if (req.session.mensagem) {
    res.locals.mensagem = req.session.mensagem;
    delete req.session.mensagem;
  }

  req.definirMensagem = function (tipo, texto) {
    req.session.mensagem = { tipo: tipo, texto: texto };
  };

  next();
}

module.exports = mensagens;
