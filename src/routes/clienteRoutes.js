const express = require('express');
const clienteController = require('../controllers/clienteController');
const { exigirLogin, exigirAgente } = require('../middlewares/autenticacao');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.param('id', validarId);

router.get('/novo', clienteController.novo);
router.post('/', clienteController.criar);

router.get('/', exigirLogin, exigirAgente, clienteController.listar);
router.get('/:id', exigirLogin, clienteController.detalhar);
router.get('/:id/editar', exigirLogin, clienteController.editar);
router.put('/:id', exigirLogin, clienteController.atualizar);
router.delete('/:id', exigirLogin, clienteController.excluir);

module.exports = router;
