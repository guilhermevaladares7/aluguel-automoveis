const mongoose = require('mongoose');
const { RegraNegocioError } = require('../utils/erros');

const SITUACOES = {
  ATIVO: 'ATIVO',
  QUITADO: 'QUITADO',
  INADIMPLENTE: 'INADIMPLENTE',
  CANCELADO: 'CANCELADO'
};

const ROTULOS_SITUACAO = {
  ATIVO: 'Ativo',
  QUITADO: 'Quitado',
  INADIMPLENTE: 'Inadimplente',
  CANCELADO: 'Cancelado'
};

const contratoSchema = new mongoose.Schema({
  pedido: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pedido',
    required: [true, 'O contrato precisa estar associado a um pedido'],
    unique: true
  },
  banco: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'O contrato precisa de um banco responsável'],
    validate: {
      validator: async function (id) {
        const banco = await mongoose.model('Agente').exists({ _id: id, tipo: 'BANCO' });
        return banco !== null;
      },
      message: 'O contrato de crédito deve ser concedido por um agente do tipo banco'
    }
  },
  valorFinanciado: {
    type: Number,
    required: [true, 'Informe o valor financiado'],
    min: [0.01, 'O valor financiado deve ser maior que zero']
  },
  prazoMeses: {
    type: Number,
    required: [true, 'Informe o prazo em meses'],
    min: [1, 'O prazo deve ser de pelo menos 1 mês'],
    max: [120, 'O prazo deve ser de no máximo 120 meses'],
    validate: {
      validator: Number.isInteger,
      message: 'O prazo deve ser um número inteiro de meses'
    }
  },
  situacao: {
    type: String,
    enum: { values: Object.values(SITUACOES), message: 'Situação de crédito inválida' },
    default: SITUACOES.ATIVO
  },
  dataConcessao: { type: Date, default: Date.now, immutable: true }
}, { collection: 'contratos_credito' });

contratoSchema.methods.pertenceAo = function (banco) {
  return this.banco.equals(banco._id);
};

contratoSchema.methods.rotuloSituacao = function () {
  return ROTULOS_SITUACAO[this.situacao];
};

contratoSchema.methods.valorParcela = function () {
  return this.valorFinanciado / this.prazoMeses;
};

contratoSchema.statics.conceder = async function (pedido, banco, dados) {
  if (!banco.ehAgente() || !banco.ehBanco()) {
    throw new RegraNegocioError('Apenas agentes do tipo banco podem conceder contratos de crédito');
  }
  if (!pedido.podeReceberContrato()) {
    throw new RegraNegocioError('Contratos de crédito só podem ser associados a pedidos aprovados ou em execução');
  }

  const jaExiste = await this.exists({ pedido: pedido._id });
  if (jaExiste) {
    throw new RegraNegocioError('Este pedido já possui um contrato de crédito');
  }

  const contrato = new this({
    pedido: pedido._id,
    banco: banco._id,
    valorFinanciado: dados.valorFinanciado,
    prazoMeses: dados.prazoMeses
  });
  await contrato.save();
  return contrato;
};

const ContratoCredito = mongoose.model('ContratoCredito', contratoSchema);

module.exports = ContratoCredito;
module.exports.SITUACOES = SITUACOES;
module.exports.ROTULOS_SITUACAO = ROTULOS_SITUACAO;
