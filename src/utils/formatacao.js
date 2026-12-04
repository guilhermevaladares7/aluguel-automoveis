function formatarData(data) {
  if (!data) {
    return '-';
  }
  return new Date(data).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function formatarDataHora(data) {
  if (!data) {
    return '-';
  }
  return new Date(data).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function dataParaInput(data) {
  if (!data) {
    return '';
  }
  return new Date(data).toISOString().slice(0, 10);
}

function formatarMoeda(valor) {
  if (valor === undefined || valor === null) {
    return '-';
  }
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarCpf(cpf) {
  if (!cpf || cpf.length !== 11) {
    return cpf;
  }
  return cpf.slice(0, 3) + '.' + cpf.slice(3, 6) + '.' + cpf.slice(6, 9) + '-' + cpf.slice(9);
}

function formatarCnpj(cnpj) {
  if (!cnpj || cnpj.length !== 14) {
    return cnpj;
  }
  return cnpj.slice(0, 2) + '.' + cnpj.slice(2, 5) + '.' + cnpj.slice(5, 8) + '/' + cnpj.slice(8, 12) + '-' + cnpj.slice(12);
}

function rotuloTipoAgente(tipo) {
  if (tipo === 'BANCO') {
    return 'Banco';
  }
  return 'Empresa';
}

function rotuloProprietario(usuario) {
  if (!usuario) {
    return 'Não identificado';
  }
  if (usuario.perfil === 'CLIENTE') {
    return 'Cliente';
  }
  return rotuloTipoAgente(usuario.tipo);
}

const rotulosParecer = {
  APROVADO: 'Aprovado',
  REPROVADO: 'Reprovado'
};

module.exports = {
  formatarData,
  formatarDataHora,
  dataParaInput,
  formatarMoeda,
  formatarCpf,
  formatarCnpj,
  rotuloTipoAgente,
  rotuloProprietario,
  rotulosParecer
};
