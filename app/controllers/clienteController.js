const Cliente = require('../models/Cliente');
const Crianca = require('../models/Crianca');
const Debito = require('../models/Debito');

// CREATE - POST /api/clientes
exports.criarCliente = async (req, res) => {
    try {
        const dados = req.body;
        const novoCliente = new Cliente(dados);
        const clienteSalvo = await novoCliente.save();

        if (dados.criancas && dados.criancas.length > 0) {
            const criancasParaSalvar = dados.criancas.map(c => ({
                ...c, cliente_id: clienteSalvo._id
            }));
            await Crianca.insertMany(criancasParaSalvar);
        }
        res.status(201).json({ success: true, message: 'Cliente cadastrado com sucesso!', id: clienteSalvo._id });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// READ ALL - GET /api/clientes
exports.listarClientes = async (req, res) => {
    try {
        const clientes = await Cliente.find({ ativo: true });
        res.json({ success: true, data: clientes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// READ ONE - GET /api/clientes/:id
exports.obterCliente = async (req, res) => {
    try {
        const cliente = await Cliente.findById(req.params.id);
        if (!cliente) return res.status(404).json({ success: false, message: 'Cliente não encontrado' });
        
        const criancas = await Crianca.find({ cliente_id: cliente._id, ativo: true });
        res.json({ success: true, data: { ...cliente.toObject(), criancas } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// UPDATE - PUT /api/clientes/:id
exports.atualizarCliente = async (req, res) => {
    try {
        const dados = req.body;
        await Cliente.findByIdAndUpdate(req.params.id, dados);
        
        // Atualiza crianças (apaga as antigas e insere as novas)
        if (dados.criancas) {
            await Crianca.deleteMany({ cliente_id: req.params.id });
            const criancasParaSalvar = dados.criancas.map(c => ({
                ...c, cliente_id: req.params.id
            }));
            await Crianca.insertMany(criancasParaSalvar);
        }
        res.json({ success: true, message: 'Cliente atualizado com sucesso!' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// DELETE - DELETE /api/clientes/:id
exports.excluirCliente = async (req, res) => {
    try {
        await Cliente.findByIdAndDelete(req.params.id);
        await Crianca.deleteMany({ cliente_id: req.params.id });
        await Debito.deleteMany({ cliente_id: req.params.id });
        res.json({ success: true, message: 'Cliente removido permanentemente.' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// FUNÇÃO EXTRA: Dar baixa nos débitos
exports.quitarDebitos = async (req, res) => {
    try {
        await Debito.updateMany(
            { cliente_id: req.params.id, status: 'pendente' }, 
            { status: 'pago' }
        );
        res.json({ success: true, message: 'Débitos quitados com sucesso!' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.limparBanco = async (req, res) => {
    try {
        await Cliente.deleteMany({});
        await Crianca.deleteMany({});
        await Debito.deleteMany({});
        res.json({ success: true });
    } catch (error) { res.status(500).json({ success: false, error: error.message }); }
};