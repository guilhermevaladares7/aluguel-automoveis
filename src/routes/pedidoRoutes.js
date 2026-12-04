const express = require('express');
const pedidoController = require('../controllers/pedidoController');
const { exigirLogin, exigirCliente } = require('../middlewares/autenticacao');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin);

router.get('/', pedidoController.listar);
router.get('/novo', exigirCliente, pedidoController.novo);
router.post('/', exigirCliente, pedidoController.criar);
router.get('/:id', pedidoController.detalhar);
router.get('/:id/editar', exigirCliente, pedidoController.editar);
router.post('/:id/editar', exigirCliente, pedidoController.atualizar);
router.post('/:id/cancelar', exigirCliente, pedidoController.cancelar);
router.post('/:id/confirmar', exigirCliente, pedidoController.confirmarExecucao);

module.exports = router;
