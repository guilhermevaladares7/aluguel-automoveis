const express = require('express');
const authRoutes = require('./authRoutes');
const clienteRoutes = require('./clienteRoutes');
const agenteRoutes = require('./agenteRoutes');
const automovelRoutes = require('./automovelRoutes');
const pedidoRoutes = require('./pedidoRoutes');

const router = express.Router();

router.use('/', authRoutes);
router.use('/clientes', clienteRoutes);
router.use('/agentes', agenteRoutes);
router.use('/automoveis', automovelRoutes);
router.use('/pedidos', pedidoRoutes);

module.exports = router;
