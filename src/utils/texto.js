function somenteDigitos(valor) {
  if (typeof valor !== 'string') {
    return valor;
  }
  return valor.replace(/\D/g, '');
}

module.exports = { somenteDigitos };
