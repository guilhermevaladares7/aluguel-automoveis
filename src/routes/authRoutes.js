const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/', authController.inicio);
router.get('/login', authController.mostrarLogin);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

module.exports = router;
