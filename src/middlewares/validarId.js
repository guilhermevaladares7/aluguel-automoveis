const mongoose = require('mongoose');

function validarId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).render('erro', {
      titulo: 'Registro não encontrado',
      mensagem: 'O identificador informado é inválido.'
    });
  }
  next();
}

module.exports = validarId;
