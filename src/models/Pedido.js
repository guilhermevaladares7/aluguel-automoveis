const mongoose = require('mongoose');
const { RegraNegocioError } = require('../utils/erros');

const STATUS = {
  EM_ANALISE: 'EM_ANALISE',
  APROVADO: 'APROVADO',
  REPROVADO: 'REPROVADO',
  CANCELADO: 'CANCELADO',
  CONTRATO_EM_EXECUCAO: 'CONTRATO_EM_EXECUCAO'
};

const ROTULOS_STATUS = {
  EM_ANALISE: 'Em análise',
  APROVADO: 'Aprovado',
  REPROVADO: 'Reprovado',
  CANCELADO: 'Cancelado',
  CONTRATO_EM_EXECUCAO: 'Contrato em execução'
};

const PARECERES = {
  APROVADO: 'APROVADO',
  REPROVADO: 'REPROVADO'
};

const STATUS_QUE_OCUPAM_AUTOMOVEL = [STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO];

function idDe(valor) {
  if (valor && valor._id) {
    return valor._id;
  }
  return valor;
}

function inicioDoDiaDeHoje() {
  const agora = new Date();
  return new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()));
}

const avaliacaoSchema = new mongoose.Schema({
  agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  data: { type: Date, required: true },
  parecer: {
    type: String,
    required: [true, 'Informe o parecer'],
    enum: { values: Object.values(PARECERES), message: 'O parecer deve ser aprovado ou reprovado' }
  },
  observacao: { type: String, required: [true, 'Informe a observação ou justificativa'], trim: true }
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: [true, 'O pedido precisa de um cliente'] },
  automovel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Automovel',
    required: [true, 'Escolha o automóvel'],
    validate: {
      validator: async function (id) {
        const existe = await mongoose.model('Automovel').exists({ _id: id });
        return existe !== null;
      },
      message: 'O automóvel escolhido não está cadastrado'
    }
  },
  dataInicio: { type: Date, required: [true, 'Informe a data de início do aluguel'] },
  dataFim: {
    type: Date,
    required: [true, 'Informe a data de término do aluguel'],
    validate: {
      validator: function (dataFim) {
        return dataFim > this.dataInicio;
      },
      message: 'A data de término deve ser posterior à data de início'
    }
  },
  dataCriacao: { type: Date, default: Date.now, immutable: true },
  status: {
    type: String,
    enum: Object.values(STATUS),
    default: STATUS.EM_ANALISE
  },
  agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
  avaliacao: { type: avaliacaoSchema, default: null }
}, { collection: 'pedidos' });

pedidoSchema.methods.pertenceAo = function (usuario) {
  return idDe(this.cliente).equals(usuario._id);
};

pedidoSchema.methods.rotuloStatus = function () {
  return ROTULOS_STATUS[this.status];
};

pedidoSchema.methods.quantidadeDeDias = function () {
  const umDia = 1000 * 60 * 60 * 24;
  return Math.round((this.dataFim - this.dataInicio) / umDia);
};

pedidoSchema.methods.podeSerEditado = function () {
  return this.status === STATUS.EM_ANALISE;
};

pedidoSchema.methods.podeSerCancelado = function () {
  return this.status === STATUS.EM_ANALISE || this.status === STATUS.APROVADO;
};

pedidoSchema.methods.podeSerAvaliado = function () {
  return this.status === STATUS.EM_ANALISE;
};

pedidoSchema.methods.podeSerExecutado = function () {
  return this.status === STATUS.APROVADO;
};

pedidoSchema.methods.podeReceberContrato = function () {
  return this.status === STATUS.APROVADO || this.status === STATUS.CONTRATO_EM_EXECUCAO;
};

pedidoSchema.methods.validarReserva = async function () {
  await this.validate();

  if (this.dataInicio < inicioDoDiaDeHoje()) {
    throw new RegraNegocioError('A data de início não pode estar no passado');
  }
  await this.verificarDisponibilidade();
};

pedidoSchema.methods.verificarDisponibilidade = async function () {
  const conflito = await this.constructor.findOne({
    _id: { $ne: this._id },
    automovel: idDe(this.automovel),
    status: { $in: STATUS_QUE_OCUPAM_AUTOMOVEL },
    dataInicio: { $lt: this.dataFim },
    dataFim: { $gt: this.dataInicio }
  });

  if (conflito) {
    throw new RegraNegocioError('O automóvel já está reservado (pedido aprovado ou em execução) nesse período');
  }
};

pedidoSchema.methods.cancelar = function () {
  if (!this.podeSerCancelado()) {
    throw new RegraNegocioError('Somente pedidos em análise ou aprovados podem ser cancelados');
  }
  this.status = STATUS.CANCELADO;
};

pedidoSchema.methods.avaliar = async function (agente, parecer, observacao) {
  if (!agente || !agente.ehAgente()) {
    throw new RegraNegocioError('Apenas agentes podem realizar avaliações financeiras');
  }
  if (this.status === STATUS.CANCELADO) {
    throw new RegraNegocioError('Um pedido cancelado não pode ser avaliado nem aprovado');
  }
  if (!this.podeSerAvaliado()) {
    throw new RegraNegocioError('Este pedido já foi avaliado');
  }
  if (parecer !== PARECERES.APROVADO && parecer !== PARECERES.REPROVADO) {
    throw new RegraNegocioError('Escolha o parecer: aprovado ou reprovado');
  }
  if (!observacao || observacao.trim() === '') {
    throw new RegraNegocioError('Informe a observação ou justificativa do parecer');
  }

  if (parecer === PARECERES.APROVADO) {
    await this.verificarDisponibilidade();
    this.status = STATUS.APROVADO;
  } else {
    this.status = STATUS.REPROVADO;
  }

  this.agente = agente._id;
  this.avaliacao = {
    agente: agente._id,
    data: new Date(),
    parecer: parecer,
    observacao: observacao
  };
};

pedidoSchema.methods.confirmarExecucao = function () {
  if (this.status === STATUS.CANCELADO) {
    throw new RegraNegocioError('Um pedido cancelado não pode ser colocado em execução');
  }
  if (!this.podeSerExecutado()) {
    throw new RegraNegocioError('Somente pedidos aprovados podem ser colocados em execução');
  }
  this.status = STATUS.CONTRATO_EM_EXECUCAO;
};

const Pedido = mongoose.model('Pedido', pedidoSchema);

module.exports = Pedido;
module.exports.STATUS = STATUS;
module.exports.ROTULOS_STATUS = ROTULOS_STATUS;
module.exports.PARECERES = PARECERES;
