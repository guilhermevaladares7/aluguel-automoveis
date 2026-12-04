const mongoose = require('mongoose');
const Usuario = require('./Usuario');
const enderecoSchema = require('./Endereco');
const { somenteDigitos } = require('../utils/texto');
const { RegraNegocioError } = require('../utils/erros');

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

agenteSchema.methods.validarExclusao = async function () {
  const avaliouPedidos = await mongoose.model('Pedido').exists({ agente: this._id });
  if (avaliouPedidos) {
    throw new RegraNegocioError('Não é possível excluir: o agente já avaliou pedidos');
  }
  const temAutomoveis = await mongoose.model('Automovel').exists({ proprietario: this._id });
  if (temAutomoveis) {
    throw new RegraNegocioError('Não é possível excluir: o agente é proprietário de automóveis');
  }
  const concedeuContratos = await mongoose.model('ContratoCredito').exists({ banco: this._id });
  if (concedeuContratos) {
    throw new RegraNegocioError('Não é possível excluir: o banco concedeu contratos de crédito');
  }
};

const Agente = Usuario.discriminator('Agente', agenteSchema, Usuario.PERFIS.AGENTE);

module.exports = Agente;
module.exports.TIPOS_AGENTE = TIPOS_AGENTE;
