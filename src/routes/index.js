const express = require('express');
const authRoutes = require('./authRoutes');
const clienteRoutes = require('./clienteRoutes');
const agenteRoutes = require('./agenteRoutes');
const automovelRoutes = require('./automovelRoutes');

const router = express.Router();

router.use('/', authRoutes);
router.use('/clientes', clienteRoutes);
router.use('/agentes', agenteRoutes);
router.use('/automoveis', automovelRoutes);

module.exports = router;
