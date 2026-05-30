-- ============================================================
-- ESQUEMA DO BANCO DE DADOS PARA O PROJETO VALIDADOC
-- Banco de dados: MySQL / MariaDB
-- ============================================================

-- Tabela para armazenar os usuários (candidatos)
-- O nome 'candidatos' foi usado para corresponder à mensagem de erro.
CREATE TABLE IF NOT EXISTS candidatos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL, -- IMPORTANTE: Armazene senhas com hash!
    perfil VARCHAR(50) NOT NULL DEFAULT 'USER',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela para armazenar os documentos enviados
CREATE TABLE IF NOT EXISTS documentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidato_id INT,
    nome_arquivo VARCHAR(255) NOT NULL,
    caminho_arquivo VARCHAR(255) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDENTE', -- Ex: PENDENTE, PROCESSADO, ERRO
    mensagem_erro TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidato_id) REFERENCES candidatos(id) ON DELETE SET NULL
);

-- Tabela para armazenar os resultados da análise do Gemini (OCR)
CREATE TABLE IF NOT EXISTS analises_ocr (
    id INT AUTO_INCREMENT PRIMARY KEY,
    documento_id INT NOT NULL,
    resultado JSON,
    confianca FLOAT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (documento_id) REFERENCES documentos(id) ON DELETE CASCADE
);