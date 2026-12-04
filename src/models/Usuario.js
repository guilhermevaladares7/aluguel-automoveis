const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { RegraNegocioError } = require('../utils/erros');

const PERFIS = {
  CLIENTE: 'CLIENTE',
  AGENTE: 'AGENTE'
};

const usuarioSchema = new mongoose.Schema({
  nome: { type: String, required: [true, 'Informe o nome'], trim: true },
  email: {
    type: String,
    required: [true, 'Informe o e-mail'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'E-mail inválido']
  },
  senha: { type: String, required: [true, 'Informe a senha'] }
}, { discriminatorKey: 'perfil', collection: 'usuarios' });

usuarioSchema.methods.definirSenha = async function (senhaPura) {
  if (!senhaPura || senhaPura.length < 6) {
    throw new RegraNegocioError('A senha deve ter pelo menos 6 caracteres');
  }
  this.senha = await bcrypt.hash(senhaPura, 10);
};

usuarioSchema.methods.verificarSenha = function (senhaPura) {
  return bcrypt.compare(senhaPura, this.senha);
};

usuarioSchema.methods.ehCliente = function () {
  return this.perfil === PERFIS.CLIENTE;
};

usuarioSchema.methods.ehAgente = function () {
  return this.perfil === PERFIS.AGENTE;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;
module.exports.PERFIS = PERFIS;
