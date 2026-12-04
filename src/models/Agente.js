const mongoose = require('mongoose');
const Usuario = require('./Usuario');
const enderecoSchema = require('./Endereco');
const { somenteDigitos } = require('../utils/texto');

const TIPOS_AGENTE = {
  EMPRESA: 'EMPRESA',
  BANCO: 'BANCO'
};

const agenteSchema = new mongoose.Schema({
  cnpj: {
    type: String,
    required: [true, 'Informe o CNPJ'],
    unique: true,
    sparse: true,
    set: somenteDigitos,
    match: [/^\d{14}$/, 'O CNPJ deve ter 14 dígitos']
  },
  endereco: { type: enderecoSchema, required: [true, 'Informe o endereço'] },
  tipo: {
    type: String,
    required: [true, 'Informe o tipo do agente'],
    enum: {
      values: Object.values(TIPOS_AGENTE),
      message: 'O tipo do agente deve ser Empresa ou Banco'
    }
  }
});

agenteSchema.methods.ehBanco = function () {
  return this.tipo === TIPOS_AGENTE.BANCO;
};

const Agente = Usuario.discriminator('Agente', agenteSchema, Usuario.PERFIS.AGENTE);

module.exports = Agente;
module.exports.TIPOS_AGENTE = TIPOS_AGENTE;
