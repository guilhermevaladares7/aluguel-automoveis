const mongoose = require('mongoose');

const NOMES_CAMPOS = {
  email: 'e-mail',
  cpf: 'CPF',
  rg: 'RG',
  cnpj: 'CNPJ',
  placa: 'placa',
  matricula: 'matrícula',
  pedido: 'pedido',
  automovel: 'automóvel',
  dataInicio: 'data de início',
  dataFim: 'data de término',
  ano: 'ano',
  valorFinanciado: 'valor financiado',
  prazoMeses: 'prazo'
};

function nomeDoCampo(campo) {
  const nome = NOMES_CAMPOS[campo];
  if (nome) {
    return nome;
  }
  return campo;
}

class RegraNegocioError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'RegraNegocioError';
  }
}

function mensagemDeErro(erro) {
  if (erro instanceof mongoose.Error.ValidationError) {
    const mensagens = [];
    for (const campo of Object.keys(erro.errors)) {
      const detalhe = erro.errors[campo];
      if (detalhe instanceof mongoose.Error.CastError) {
        mensagens.push('Valor inválido no campo ' + nomeDoCampo(campo));
      } else {
        mensagens.push(detalhe.message);
      }
    }
    return mensagens.join('. ');
  }

  if (erro.code === 11000) {
    const campo = Object.keys(erro.keyPattern || {})[0];
    return 'Já existe um cadastro com esse ' + nomeDoCampo(campo);
  }

  return erro.message;
}

module.exports = { RegraNegocioError, mensagemDeErro };
