const express = require('express');
const contratoController = require('../controllers/contratoController');
const { exigirLogin, exigirBanco } = require('../middlewares/autenticacao');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.param('id', validarId);
router.param('pedidoId', validarId);
router.use(exigirLogin, exigirBanco);

router.get('/', contratoController.listar);
router.get('/novo/:pedidoId', contratoController.novo);
router.post('/novo/:pedidoId', contratoController.criar);
router.get('/:id/editar', contratoController.editar);
router.post('/:id/editar', contratoController.atualizar);
router.post('/:id/excluir', contratoController.excluir);

module.exports = router;
