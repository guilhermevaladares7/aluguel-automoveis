const express = require('express');
const authRoutes = require('./authRoutes');
const clienteRoutes = require('./clienteRoutes');
const agenteRoutes = require('./agenteRoutes');
const automovelRoutes = require('./automovelRoutes');
const pedidoRoutes = require('./pedidoRoutes');
const avaliacaoRoutes = require('./avaliacaoRoutes');
const contratoRoutes = require('./contratoRoutes');

const router = express.Router();

router.use('/', authRoutes);
router.use('/clientes', clienteRoutes);
router.use('/agentes', agenteRoutes);
router.use('/automoveis', automovelRoutes);
router.use('/pedidos', pedidoRoutes);
router.use('/avaliacoes', avaliacaoRoutes);
router.use('/contratos', contratoRoutes);

module.exports = router;
