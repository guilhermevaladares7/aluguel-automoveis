const ContratoCredito = require('../models/ContratoCredito');

async function cancelarPedido(pedido, usuario) {
  pedido.cancelar(usuario);
  await pedido.save();

  await ContratoCredito.updateOne(
    { pedido: pedido._id },
    { situacao: ContratoCredito.SITUACOES.CANCELADO }
  );
}

module.exports = { cancelarPedido };
