require("dotenv").config({ path: __dirname + '/.env' }); // Garante que ache o .env na mesma pasta
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Configurar EJS (Apontando para a pasta app/views)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../app/views'));

// Pasta Pública
app.use(express.static(path.join(__dirname, "../public")));

// Conexão Mongoose
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB conectado!"))
    .catch(err => console.error("❌ Erro no MongoDB:", err.message));

// Importação das Rotas da pasta app/routes
const authRoutes = require('../app/routes/authRoutes');
const viewRoutes = require('../app/routes/viewRoutes');
const apiRoutes = require('../app/routes/apiRoutes');

// Uso das Rotas
app.use('/auth', authRoutes);
app.use('/', viewRoutes);
app.use('/api', apiRoutes);


module.exports = app;