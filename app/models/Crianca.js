const mongoose = require('mongoose');

const criancaSchema = new mongoose.Schema({
    cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
    nome: { type: String, required: true },
    data_nascimento: { type: Date, required: true },
    alergia: { type: String, default: 'Nenhuma' },
    observacoes: { type: String, default: '' },
    ativo: { type: Boolean, default: true }
});

module.exports = mongoose.model('Crianca', criancaSchema);