-- Arquivo: /sql/hotel_infantil.sql
CREATE DATABASE IF NOT EXISTS hotel_infantil;
USE hotel_infantil;

-- Tabela de clientes (responsáveis)
CREATE TABLE clientes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome_pai VARCHAR(100) NOT NULL,
    cpf_pai VARCHAR(14) UNIQUE NOT NULL,
    telefone_pai VARCHAR(15) NOT NULL,
    email_pai VARCHAR(100),
    nome_mae VARCHAR(100),
    cpf_mae VARCHAR(14),
    telefone_mae VARCHAR(15),
    email_mae VARCHAR(100),
    endereco TEXT,
    cidade VARCHAR(50),
    estado VARCHAR(2),
    cep VARCHAR(9),
    status ENUM('ativo', 'inativo') DEFAULT 'ativo',
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT
);

-- Tabela de crianças
CREATE TABLE criancas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cliente_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    data_nascimento DATE,
    alergias TEXT,
    restricoes_alimentares TEXT,
    medicamentos TEXT,
    observacoes TEXT,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- Tabela de tipos de hospedagem
CREATE TABLE servicos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo VARCHAR(50) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    descricao VARCHAR(255)
);

-- Inserir serviços
INSERT INTO servicos (tipo, valor, descricao) VALUES 
('hora', 30.00, 'Hospedagem por hora'),
('diaria', 80.00, 'Diária completa'),
('semanal', 350.00, 'Pacote semanal'),
('mensal', 1000.00, 'Pacote mensal');

-- Tabela de contratos
CREATE TABLE contratos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cliente_id INT NOT NULL,
    crianca_id INT,
    servico_id INT NOT NULL,
    data_inicio DATE NOT NULL,
    data_termino DATE,
    valor_total DECIMAL(10,2) NOT NULL,
    status ENUM('ativo', 'concluido', 'cancelado') DEFAULT 'ativo',
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (crianca_id) REFERENCES criancas(id),
    FOREIGN KEY (servico_id) REFERENCES servicos(id)
);

-- Tabela de débitos
CREATE TABLE debitos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cliente_id INT NOT NULL,
    contrato_id INT,
    descricao VARCHAR(255),
    valor_debito DECIMAL(10,2) NOT NULL,
    data_vencimento DATE NOT NULL,
    status ENUM('pendente', 'pago', 'vencido') DEFAULT 'pendente',
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (contrato_id) REFERENCES contratos(id)
);

-- Tabela de pagamentos
CREATE TABLE pagamentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cliente_id INT NOT NULL,
    data_pagamento DATE NOT NULL,
    valor_pago DECIMAL(10,2) NOT NULL,
    forma_pagamento ENUM('dinheiro', 'cartao', 'pix', 'transferencia') DEFAULT 'dinheiro',
    observacoes TEXT,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- Inserir dados de exemplo (6 clientes conforme solicitado)
INSERT INTO clientes (nome_pai, cpf_pai, telefone_pai, email_pai, nome_mae, telefone_mae, endereco, cidade, estado, status) VALUES
-- Cliente 1: Inadimplente - deve diária
('Carlos Santos', '111.222.333-44', '(11) 97777-7777', 'carlos@email.com', 'Ana Santos', '(11) 96666-6666', 'Rua das Flores, 123', 'São Paulo', 'SP', 'ativo'),
-- Cliente 2: Inadimplente - deve semanal
('Roberto Lima', '222.333.444-55', '(11) 95555-5555', 'roberto@email.com', 'Fernanda Lima', '(11) 94444-4444', 'Av. Paulista, 1000', 'São Paulo', 'SP', 'ativo'),
-- Cliente 3: Inadimplente - deve mensal
('Marcos Oliveira', '333.444.555-66', '(11) 93333-3333', 'marcos@email.com', 'Patrícia Oliveira', '(11) 92222-2222', 'Rua das Palmeiras, 456', 'São Paulo', 'SP', 'ativo'),
-- Cliente 4: Em dia
('Antônio Costa', '444.555.666-77', '(11) 91111-1111', 'antonio@email.com', 'Juliana Costa', '(11) 90000-0000', 'Alameda Santos, 789', 'São Paulo', 'SP', 'ativo'),
-- Cliente 5: Em dia
('Felipe Mendes', '555.666.777-88', '(11) 88888-8888', 'felipe@email.com', 'Camila Mendes', '(11) 87777-7777', 'Rua das Acácias, 321', 'São Paulo', 'SP', 'ativo'),
-- Cliente 6: Em dia
('Ricardo Almeida', '666.777.888-99', '(11) 86666-6666', 'ricardo@email.com', 'Vanessa Almeida', '(11) 85555-5555', 'Av. Brasil, 1500', 'São Paulo', 'SP', 'ativo');

-- Inserir crianças
INSERT INTO criancas (cliente_id, nome, data_nascimento) VALUES
(1, 'Lucas Santos', '2019-03-10'),
(2, 'Beatriz Lima', '2017-08-25'),
(2, 'Gabriel Lima', '2021-11-30'),
(3, 'Isabela Oliveira', '2016-12-05'),
(4, 'Rafael Costa', '2018-07-20'),
(5, 'Sophia Mendes', '2019-04-12'),
(5, 'Enzo Mendes', '2022-09-18'),
(6, 'Laura Almeida', '2017-10-08');

-- Inserir contratos
INSERT INTO contratos (cliente_id, servico_id, data_inicio, valor_total, status) VALUES
(1, 2, '2024-01-15', 80.00, 'ativo'),   -- Diária
(2, 3, '2024-01-01', 350.00, 'ativo'),  -- Semanal
(3, 4, '2024-01-01', 1000.00, 'ativo'), -- Mensal
(4, 1, '2024-02-01', 30.00, 'ativo'),   -- Hora
(5, 2, '2024-01-15', 80.00, 'ativo'),   -- Diária
(6, 4, '2024-01-01', 1000.00, 'ativo'); -- Mensal

-- Inserir débitos (3 clientes inadimplentes)
INSERT INTO debitos (cliente_id, contrato_id, descricao, valor_debito, data_vencimento, status) VALUES
(1, 1, 'Diária vencida', 80.00, '2024-03-31', 'pendente'),
(2, 2, 'Semanal vencida', 350.00, '2024-03-31', 'pendente'),
(3, 3, 'Mensalidade vencida', 1000.00, '2024-03-31', 'pendente');

-- Inserir histórico de pagamentos (3 meses)
-- Cliente 1 (inadimplente) - pagou 2 meses
INSERT INTO pagamentos (cliente_id, data_pagamento, valor_pago, forma_pagamento, observacoes) VALUES
(1, '2024-01-31', 80.00, 'cartao', 'Pagamento diária - Jan'),
(1, '2024-02-28', 80.00, 'cartao', 'Pagamento diária - Fev');

-- Cliente 2 (inadimplente) - pagou 2 meses
INSERT INTO pagamentos (cliente_id, data_pagamento, valor_pago, forma_pagamento, observacoes) VALUES
(2, '2024-01-31', 350.00, 'pix', 'Pagamento semanal - Jan'),
(2, '2024-02-28', 350.00, 'pix', 'Pagamento semanal - Fev');

-- Cliente 3 (inadimplente) - pagou 2 meses
INSERT INTO pagamentos (cliente_id, data_pagamento, valor_pago, forma_pagamento, observacoes) VALUES
(3, '2024-01-31', 1000.00, 'transferencia', 'Pagamento mensal - Jan'),
(3, '2024-02-28', 1000.00, 'transferencia', 'Pagamento mensal - Fev');

-- Cliente 4 (em dia) - pagou 2 meses
INSERT INTO pagamentos (cliente_id, data_pagamento, valor_pago, forma_pagamento, observacoes) VALUES
(4, '2024-02-15', 300.00, 'cartao', '10 horas - Fev'),
(4, '2024-03-15', 450.00, 'cartao', '15 horas - Mar');

-- Cliente 5 (em dia) - pagou 3 meses
INSERT INTO pagamentos (cliente_id, data_pagamento, valor_pago, forma_pagamento, observacoes) VALUES
(5, '2024-01-31', 80.00, 'dinheiro', 'Diária - Jan'),
(5, '2024-02-28', 80.00, 'dinheiro', 'Diária - Fev'),
(5, '2024-03-31', 80.00, 'dinheiro', 'Diária - Mar');

-- Cliente 6 (em dia) - pagou 3 meses
INSERT INTO pagamentos (cliente_id, data_pagamento, valor_pago, forma_pagamento, observacoes) VALUES
(6, '2024-01-31', 1000.00, 'pix', 'Mensalidade - Jan'),
(6, '2024-02-28', 1000.00, 'pix', 'Mensalidade - Fev'),
(6, '2024-03-31', 1000.00, 'pix', 'Mensalidade - Mar');