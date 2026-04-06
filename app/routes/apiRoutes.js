const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');
const authController = require('../controllers/authController');

router.use(authController.verificarLogin);

// Rotas CRUD baseadas na sua tabela
router.post('/clientes', clienteController.criarCliente);
router.get('/clientes', clienteController.listarClientes);
router.get('/clientes/:id', clienteController.obterCliente);
router.put('/clientes/:id', clienteController.atualizarCliente);
router.delete('/clientes/:id', clienteController.excluirCliente);

// Rota para quitar inadimplência
router.put('/clientes/:id/quitar-debitos', clienteController.quitarDebitos);

// Limpar sistema
router.delete('/admin/limpar-tudo', clienteController.limparBanco);

module.exports = router;