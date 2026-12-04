const mongoose = require('mongoose');

const enderecoSchema = new mongoose.Schema({
  logradouro: { type: String, required: [true, 'Informe o logradouro do endereço'], trim: true },
  bairro: { type: String, trim: true },
  cidade: { type: String, required: [true, 'Informe a cidade do endereço'], trim: true },
  uf: {
    type: String,
    required: [true, 'Informe a UF do endereço'],
    uppercase: true,
    trim: true,
    match: [/^[A-Z]{2}$/, 'A UF deve ter 2 letras']
  },
  cep: {
    type: String,
    trim: true,
    match: [/^\d{5}-?\d{3}$/, 'O CEP deve ter 8 dígitos']
  }
}, { _id: false });

enderecoSchema.methods.formatar = function () {
  let texto = this.logradouro;
  if (this.bairro) {
    texto = texto + ', ' + this.bairro;
  }
  texto = texto + ' - ' + this.cidade + '/' + this.uf;
  if (this.cep) {
    texto = texto + ' - CEP ' + this.cep;
  }
  return texto;
};

module.exports = enderecoSchema;
