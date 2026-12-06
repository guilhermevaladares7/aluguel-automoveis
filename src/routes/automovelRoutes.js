const express = require('express');
const automovelController = require('../controllers/automovelController');
const { exigirLogin, exigirAgente } = require('../middlewares/autenticacao');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin);

router.get('/', automovelController.listar);
router.get('/novo', exigirAgente, automovelController.novo);
router.post('/', exigirAgente, automovelController.criar);
router.get('/:id', automovelController.detalhar);
router.get('/:id/editar', exigirAgente, automovelController.editar);
router.put('/:id', exigirAgente, automovelController.atualizar);
router.delete('/:id', exigirAgente, automovelController.excluir);

module.exports = router;
