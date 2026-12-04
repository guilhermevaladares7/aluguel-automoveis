const express = require('express');
const authRoutes = require('./authRoutes');
const clienteRoutes = require('./clienteRoutes');
const agenteRoutes = require('./agenteRoutes');

const router = express.Router();

router.use('/', authRoutes);
router.use('/clientes', clienteRoutes);
router.use('/agentes', agenteRoutes);

module.exports = router;
