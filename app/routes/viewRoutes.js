const express = require('express');
const router = express.Router();
const path = require('path');
const authController = require('../controllers/authController');

// Importando os Modelos do Banco de Dados
const Cliente = require('../models/Cliente');
const Crianca = require('../models/Crianca');
const Debito = require('../models/Debito');

// Rota pública (Tela de Login)
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// Rota protegida (Painel Administrativo)
router.get('/cadastro', authController.verificarLogin, async (req, res) => {
    try {
        // 1. Busca todos os clientes ativos organizados do mais novo para o mais antigo
        const clientesBrutos = await Cliente.find({ ativo: true }).sort({ data_cadastro: -1 });

        // 2. Junta as informações de cada cliente com as suas respectivas crianças e débitos
        const clientesCompletos = await Promise.all(clientesBrutos.map(async (cliente) => {
            const criancas = await Crianca.find({ cliente_id: cliente._id, ativo: true });
            
            // Tenta buscar os débitos (se a coleção existir)
            let debitos = [];
            try {
                debitos = await Debito.find({ cliente_id: cliente._id, status: { $in: ['pendente', 'parcial'] }, ativo: true });
            } catch (err) {
                // Se a coleção de débitos ainda não existir, ignora
            }
            
            const totalDebitos = debitos.reduce((sum, d) => sum + (d.valor_atual || 0), 0);
            
            return {
                ...cliente.toObject(),
                criancas: criancas, 
                totalDebitos: totalDebitos,
                isInadimplente: debitos.length > 0
            };
        }));

        // 3. Calcula as Estatísticas Gerais do Sistema
        const totalCriancasGeral = await Crianca.countDocuments({ ativo: true });
        const totalDebitosGeral = clientesCompletos.reduce((sum, c) => sum + c.totalDebitos, 0);
        const totalInadimplentes = clientesCompletos.filter(c => c.isInadimplente).length;

        // 4. Envia os dados e os STATS para o cadastro.ejs renderizar a página sem erros!
        res.render('cadastro', { 
            title: 'Painel Admin',
            clientes: clientesCompletos,
            stats: {
                totalClientes: clientesCompletos.length,
                totalCriancas: totalCriancasGeral,
                totalDebitos: totalDebitosGeral,
                totalInadimplentes: totalInadimplentes
            }
        });
    } catch (error) {
        console.error("Erro ao buscar dados para o painel:", error);
        // Se der erro no banco, carrega a tela zerada em vez de explodir o erro vermelho
        res.render('cadastro', { 
            title: 'Painel Admin (Erro de Conexão)',
            clientes: [],
            stats: { totalClientes: 0, totalCriancas: 0, totalDebitos: 0, totalInadimplentes: 0 }
        });
    }
});

module.exports = router;