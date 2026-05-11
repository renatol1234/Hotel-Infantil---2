# Sistema de Gestão - Hotel Infantil

Sistema web desenvolvido em Node.js para gerenciamento de clientes, crianças matriculadas e controle financeiro de um hotel infantil.

---

# 📌 Sobre o Projeto

O sistema foi criado com foco em automatizar o processo de:

* Cadastro de responsáveis
* Cadastro de crianças
* Controle de planos
* Controle de débitos
* Aplicação de descontos
* Gestão financeira básica
* Controle de inadimplência

O projeto utiliza arquitetura MVC e banco de dados MongoDB.

---

# 🚀 Tecnologias Utilizadas

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

## Frontend

* HTML5
* CSS3
* JavaScript
* EJS

## Outros

* Fetch API
* ViaCEP API

---

# 🏗️ Arquitetura do Projeto

O sistema segue o padrão MVC:

```bash
project/
│
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── views/
│   └── public/
│
├── app.js
├── package.json
└── README.md
```

---

# 📂 Funcionalidades

# 👥 Gestão de Clientes

* Cadastro de responsáveis
* Cadastro de endereço
* Edição de clientes
* Exclusão de clientes
* Validação de responsáveis obrigatórios

---

# 👶 Gestão de Crianças

* Cadastro de múltiplas crianças
* Relacionamento entre cliente e criança
* Controle de alergias
* Observações personalizadas

---

# 💰 Controle Financeiro

* Geração automática de débitos
* Cobrança por quantidade de crianças
* Controle de inadimplência
* Baixa manual de débitos
* Aplicação de desconto promocional

---

# 🧠 Regras de Negócio

## Cálculo Automático dos Planos

O sistema calcula automaticamente:

* Plano Diário
* Plano Semanal
* Plano Mensal

Com base em:

* período contratado
* quantidade de crianças
* desconto aplicado

---

# 🔥 Exemplo de Regra de Negócio

```js
function calcularValor(plano, data_inicio, data_termino, qtdCriancas = 1, desconto = false) {

    let total = valorBase * qtdCriancas;

    if (desconto) {
        total = total * 0.85;
    }

    return total;
}
```

---

# 🔀 Rotas da API

## Clientes

| Método | Rota                | Descrição         |
| ------ | ------------------- | ----------------- |
| POST   | `/api/clientes`     | Criar cliente     |
| GET    | `/api/clientes`     | Listar clientes   |
| GET    | `/api/clientes/:id` | Buscar cliente    |
| PUT    | `/api/clientes/:id` | Atualizar cliente |
| DELETE | `/api/clientes/:id` | Excluir cliente   |

---

## Débitos

| Método | Rota                               | Descrição                          |
| ------ | ---------------------------------- | ---------------------------------- |
| GET    | `/api/debitos`                     | Listar débitos                     |
| PUT    | `/api/debitos/:id/pagar`           | Quitar débito                      |
| PUT    | `/api/clientes/:id/quitar-debitos` | Quitar todos os débitos do cliente |

---

# 🗄️ Banco de Dados

O projeto utiliza MongoDB com Mongoose ODM.

## Collections

* clientes
* criancas
* debitos

---

# 📌 Exemplo de Model

```js
const criancaSchema = new mongoose.Schema({
    cliente_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cliente'
    },

    nome: {
        type: String,
        required: true
    },

    data_nascimento: {
        type: Date,
        required: true
    }
});
```

---

# ⚙️ Instalação

## 1. Clonar o projeto

```bash
git clone SEU_REPOSITORIO
```

---

## 2. Entrar na pasta

```bash
cd nome-do-projeto
```

---

## 3. Instalar dependências

```bash
npm install
```

---

## 4. Configurar MongoDB

Crie um arquivo `.env`

```env
MONGO_URI=sua_string_mongodb
PORT=3000
```

---

## 5. Rodar o projeto

```bash
npm start
```

---

# 🌐 Acesso

```bash
http://localhost:3000
```

---

# 📖 Conceitos Aplicados

* CRUD Completo
* Arquitetura MVC
* API REST
* Relacionamento entre collections
* Regras de negócio
* Persistência NoSQL
* Validação backend/frontend
* Programação assíncrona

---

# 🎯 Objetivo Acadêmico

Projeto desenvolvido para fins acadêmicos com foco em:

* Backend com Node.js
* Banco NoSQL
* Estruturação MVC
* Integração frontend/backend
* Regras reais de negócio

---

# 👨‍💻 Autor

Renato

---

# 📜 Licença

Projeto para fins educacionais.
