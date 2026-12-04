const express = require('express');
const avaliacaoController = require('../controllers/avaliacaoController');
const { exigirLogin, exigirAgente } = require('../middlewares/autenticacao');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin, exigirAgente);

router.get('/', avaliacaoController.listarPendentes);
router.get('/:id', avaliacaoController.formulario);
router.post('/:id', avaliacaoController.registrar);

module.exports = router;
