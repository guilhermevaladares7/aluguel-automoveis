const mongoose = require('mongoose');
const { RegraNegocioError } = require('../utils/erros');

function normalizarPlaca(valor) {
  if (typeof valor !== 'string') {
    return valor;
  }
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

const automovelSchema = new mongoose.Schema({
  matricula: {
    type: String,
    required: [true, 'Informe a matrícula do veículo'],
    unique: true,
    trim: true,
    uppercase: true
  },
  placa: {
    type: String,
    required: [true, 'Informe a placa'],
    unique: true,
    set: normalizarPlaca,
    match: [/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, 'Placa inválida (use o formato ABC1234 ou ABC1D23)']
  },
  marca: { type: String, required: [true, 'Informe a marca'], trim: true },
  modelo: { type: String, required: [true, 'Informe o modelo'], trim: true },
  ano: {
    type: Number,
    required: [true, 'Informe o ano'],
    min: [1950, 'O ano deve ser a partir de 1950'],
    validate: {
      validator: function (ano) {
        return ano <= new Date().getFullYear() + 1;
      },
      message: 'O ano não pode ser maior que o próximo ano'
    }
  },
  proprietario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'Informe o proprietário (cliente, empresa ou banco)'],
    validate: {
      validator: async function (id) {
        const existe = await mongoose.model('Usuario').exists({ _id: id });
        return existe !== null;
      },
      message: 'O proprietário informado não está cadastrado'
    }
  }
}, { collection: 'automoveis' });

automovelSchema.methods.descricao = function () {
  return this.marca + ' ' + this.modelo + ' ' + this.ano + ' (' + this.placa + ')';
};

automovelSchema.methods.validarExclusao = async function () {
  const temPedidos = await mongoose.model('Pedido').exists({ automovel: this._id });
  if (temPedidos) {
    throw new RegraNegocioError('Não é possível excluir: o automóvel possui pedidos registrados');
  }
};

module.exports = mongoose.model('Automovel', automovelSchema);
