const express = require('express');
const agenteController = require('../controllers/agenteController');
const { exigirLogin, exigirAgente } = require('../middlewares/autenticacao');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.param('id', validarId);

router.get('/novo', agenteController.novo);
router.post('/', agenteController.criar);

router.get('/', exigirLogin, exigirAgente, agenteController.listar);
router.get('/:id', exigirLogin, exigirAgente, agenteController.detalhar);
router.get('/:id/editar', exigirLogin, exigirAgente, agenteController.editar);
router.post('/:id/editar', exigirLogin, exigirAgente, agenteController.atualizar);
router.post('/:id/excluir', exigirLogin, exigirAgente, agenteController.excluir);

module.exports = router;
