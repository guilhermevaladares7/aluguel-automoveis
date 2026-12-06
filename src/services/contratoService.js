const ContratoCredito = require('../models/ContratoCredito');
const { RegraNegocioError } = require('../utils/erros');

async function concederContrato(pedido, banco, dados) {
  if (!banco.ehAgente() || !banco.ehBanco()) {
    throw new RegraNegocioError('Apenas agentes do tipo banco podem conceder contratos de crédito');
  }
  if (!pedido.podeReceberContrato()) {
    throw new RegraNegocioError('Contratos de crédito só podem ser associados a pedidos aprovados ou em execução');
  }

  const jaExiste = await ContratoCredito.exists({ pedido: pedido._id });
  if (jaExiste) {
    throw new RegraNegocioError('Este pedido já possui um contrato de crédito');
  }

  const contrato = new ContratoCredito({
    pedido: pedido._id,
    banco: banco._id,
    valorFinanciado: dados.valorFinanciado,
    prazoMeses: dados.prazoMeses
  });
  await contrato.save();

  pedido.registrarEvento('Contrato de crédito concedido: ' + contrato.prazoMeses + ' meses', banco);
  await pedido.save();

  return contrato;
}

module.exports = { concederContrato };
