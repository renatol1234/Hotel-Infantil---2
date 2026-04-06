const mongoose = require('mongoose');

const debitoSchema = new mongoose.Schema({
    cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
    valor_atual: { type: Number, required: true },
    status: { type: String, enum: ['pendente', 'pago', 'parcial'], default: 'pendente' },
    ativo: { type: Boolean, default: true }
});

module.exports = mongoose.model('Debito', debitoSchema);