const mongoose = require('mongoose');
const Usuario = require('./Usuario');
const enderecoSchema = require('./Endereco');
const { somenteDigitos } = require('../utils/texto');
const { RegraNegocioError } = require('../utils/erros');

const MAXIMO_EMPREGOS = 3;

const empregoSchema = new mongoose.Schema({
  entidade: { type: String, required: [true, 'Informe a entidade empregadora'], trim: true },
  rendimento: {
    type: Number,
    required: [true, 'Informe o rendimento do vínculo'],
    min: [0, 'O rendimento não pode ser negativo']
  }
}, { _id: false });

const clienteSchema = new mongoose.Schema({
  cpf: {
    type: String,
    required: [true, 'Informe o CPF'],
    unique: true,
    sparse: true,
    set: somenteDigitos,
    match: [/^\d{11}$/, 'O CPF deve ter 11 dígitos']
  },
  rg: {
    type: String,
    required: [true, 'Informe o RG'],
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true
  },
  endereco: { type: enderecoSchema, required: [true, 'Informe o endereço'] },
  profissao: { type: String, required: [true, 'Informe a profissão'], trim: true },
  empregos: {
    type: [empregoSchema],
    validate: {
      validator: function (lista) {
        return lista.length <= MAXIMO_EMPREGOS;
      },
      message: 'Um cliente pode ter no máximo ' + MAXIMO_EMPREGOS + ' vínculos empregatícios'
    }
  }
});

clienteSchema.methods.rendaTotal = function () {
  let total = 0;
  for (const emprego of this.empregos) {
    total = total + emprego.rendimento;
  }
  return total;
};

clienteSchema.methods.validarExclusao = async function () {
  const temPedidos = await mongoose.model('Pedido').exists({ cliente: this._id });
  if (temPedidos) {
    throw new RegraNegocioError('Não é possível excluir: o cliente possui pedidos registrados');
  }
  const temAutomoveis = await mongoose.model('Automovel').exists({ proprietario: this._id });
  if (temAutomoveis) {
    throw new RegraNegocioError('Não é possível excluir: o cliente é proprietário de automóveis');
  }
};

const Cliente = Usuario.discriminator('Cliente', clienteSchema, Usuario.PERFIS.CLIENTE);

module.exports = Cliente;
module.exports.MAXIMO_EMPREGOS = MAXIMO_EMPREGOS;
