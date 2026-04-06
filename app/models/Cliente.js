const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema({
    nome_mae: { type: String, required: true },
    sobrenome_mae: { type: String, required: true },
    telefone_mae: { type: String, required: true },
    email_mae: String,
    data_nascimento_mae: Date,
    nome_pai: String,
    telefone_pai: String,
    email_pai: String,
    data_nascimento_pai: Date,
    cep: String,
    endereco: String,
    numero: String,
    bairro_cidade: String,
    plano: String,
    forma_pagamento: String,
    data_inicio: Date,
    data_termino: Date,
    status_cliente: { type: String, default: 'ativo' },
    data_cadastro: { type: Date, default: Date.now },
    ativo: { type: Boolean, default: true }
});

module.exports = mongoose.model('Cliente', clienteSchema);