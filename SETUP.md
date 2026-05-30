# ValidaDoc - Sistema de Validação de Documentos
## Versão 2.0 - Gemini 1.5 Flash

Sistema simplificado de validação de documentos (CNH, Comprovante de Residência, etc.) usando **Google Gemini 1.5 Flash** para processamento de imagens e extração de dados via IA.

---

## 🚀 Quick Start

### 1️⃣ Instalar Dependências

**Backend:**
```bash
cd back
pip install -r requirements.txt
```

**Frontend:**
```bash
cd front
npm install
```

### 2️⃣ Configurar Variáveis de Ambiente

Crie um arquivo `.env` na pasta `back/`:

```env
GEMINI_API_KEY=sua_chave_aqui
```

Obtenha sua chave em: https://ai.google.dev

### 3️⃣ Iniciar Backend

```bash
cd back
python main.py
```

API estará em: `http://localhost:8000`
Documentação: `http://localhost:8000/docs`

### 4️⃣ Iniciar Frontend

```bash
cd front
npm run dev
```

Aplicação estará em: `http://localhost:5173`

---

## 📋 Credenciais de Teste

| Email | Senha | Perfil |
|-------|-------|--------|
| `admin@example.com` | `admin123` | Admin |
| `user@example.com` | `user123` | Usuário |

---

## 📄 Documentos Suportados

- ✅ **CNH** - Carteira Nacional de Habilitação
- ✅ **Comprovante de Residência** - Água, luz, internet, etc.
- ✅ **Holerite** - Contracheque/comprovante de renda
- ✅ **RG** - Registro Geral
- ✅ **Outros** - Documentos genéricos

---

## 🔄 Fluxo de Funcionamento

1. **Login** → Autenticar usuário
2. **Upload** → Selecionar documento e tipo
3. **Processamento** → Gemini 1.5 Flash analisa a imagem
4. **Resultados** → Dados extraídos em JSON
5. **Download** → Exportar resultados (opcional)

---

## 🛠️ Arquitetura

```
back/
  └─ main.py              # API FastAPI (única rota)
  └─ requirements.txt     # Dependências Python
  
front/
  └─ src/
     ├─ screens/
     │  ├─ LoginScreen.tsx          # Tela de login/registro
     │  ├─ EnvioScreen.tsx          # Upload de documentos
     │  └─ ProcessamentoScreen.tsx  # Resultados
     ├─ App.tsx                     # Componente principal
     └─ index.css                   # Estilos globais
```

---

## 📡 API Endpoints

### Login
```
POST /login
Content-Type: application/json

{
  "email": "admin@example.com",
  "senha": "admin123"
}

Response:
{
  "autenticado": true,
  "usuario_id": 1,
  "nome": "Administrador",
  "email": "admin@example.com",
  "mensagem": "Login realizado com sucesso!"
}
```

### Validar Documento
```
POST /validar-documento
Content-Type: multipart/form-data

Parâmetros:
- arquivo: (file) Imagem ou PDF
- tipo_documento: CNH | RESIDENCIA | HOLERITE | RG | OUTRO

Response:
{
  "status": "sucesso",
  "arquivo": "documento.jpg",
  "tipo_documento": "CNH",
  "confianca": 0.95,
  "dados_extraidos": {
    "nome": "João Silva",
    "numero_cnh": "12345678900",
    "data_validade": "2030-05-15",
    "legibilidade": "95%",
    ...
  },
  "timestamp": "2024-05-29T10:30:00"
}
```

### Saúde da API
```
GET /health

Response:
{
  "status": "ok",
  "api": "ValidaDoc - Gemini 1.5 Flash",
  "timestamp": "2024-05-29T10:30:00"
}
```

### Testar Gemini
```
POST /teste-gemini

Response:
{
  "status": "sucesso",
  "resposta": "Gemini 1.5 Flash está funcionando!",
  "modelo": "gemini-1.5-flash"
}
```

---

## 🔒 Autenticação Simplificada

A autenticação é **em memória** (usuários de teste). Em produção, conecte a um banco de dados:

**Arquivo:** `back/main.py` (linhas ~230-260)

```python
USUARIOS_TESTE = {
    "seu@email.com": {
        "senha": "sua_senha",
        "id": 1,
        "nome": "Seu Nome",
        "perfil": "user"
    }
}
```

---

## 🎯 Prompts de IA

Cada tipo de documento tem um prompt especializado. Customize em `back/main.py` na função `criar_prompt_extracao()`.

### Exemplo para CNH:
```python
"CNH": """
Você é um especialista em análise de CNH...
Extraia: Nome, Número CNH, Data de nascimento, Data de validade, Categorias, CPF
Retorne APENAS em JSON com as chaves: nome, numero_cnh, data_nascimento, data_validade, categorias, cpf, legibilidade, status_validade, qualidade_imagem
"""
```

---

## 📊 Formatos de Resposta

### CNH
```json
{
  "nome": "João Silva",
  "numero_cnh": "12345678900",
  "data_nascimento": "1990-01-15",
  "data_validade": "2030-05-15",
  "categorias": ["A", "B"],
  "cpf": "12345678900",
  "legibilidade": "95%",
  "status_validade": "Válido",
  "qualidade_imagem": "Excelente"
}
```

### Comprovante de Residência
```json
{
  "nome": "João Silva",
  "endereco": "Rua das Flores, 123, Apt 456, São Paulo, SP",
  "cep": "01234567",
  "data_documento": "2024-05-15",
  "tipo_comprovante": "Conta de Luz",
  "legibilidade": "90%",
  "documento_valido": "Sim",
  "qualidade_imagem": "Boa"
}
```

---

## 🐛 Troubleshooting

### ❌ "GEMINI_API_KEY não configurada"
- Crie `.env` na pasta `back/`
- Adicione sua chave: `GEMINI_API_KEY=sua_chave_aqui`

### ❌ "Erro ao conectar com servidor"
- Verifique se backend está rodando: `http://localhost:8000/health`
- Confirme que o frontend está em `http://localhost:5173`

### ❌ "Arquivo vazio ou inválido"
- Use: PDF, JPG, PNG, GIF ou WebP
- Tamanho máximo: depende da API Gemini (geralmente 5MB)

### ❌ "Resposta JSON inválida"
- Verifique o prompt em `criar_prompt_extracao()`
- Teste via `POST /teste-gemini`

---

## 📦 Dependências Principais

### Backend
- **FastAPI** - Framework web
- **Uvicorn** - Servidor ASGI
- **google-generativeai** - API Gemini
- **python-dotenv** - Variáveis de ambiente

### Frontend
- **React 19** - Framework UI
- **Vite** - Build tool
- **TypeScript** - Tipagem estática

---

## 🚀 Deploy

### Backend (Render, Heroku, Google Cloud, AWS)
```bash
# Criar Procfile
web: uvicorn back.main:app --host 0.0.0.0 --port $PORT
```

### Frontend (Vercel, Netlify, GitHub Pages)
```bash
npm run build
# Fazer deploy da pasta `dist/`
```

---

## 📝 Licença

Este projeto é de uso livre para fins educacionais e comerciais.

---

## 🆘 Suporte

Para dúvidas ou problemas:
1. Verifique a documentação da API: `http://localhost:8000/docs`
2. Consulte a seção Troubleshooting acima
3. Verifique os logs da aplicação

---

**Versão:** 2.0.0  
**Última atualização:** 29 de Maio de 2024  
**Mantido por:** Seu Nome

## ✅ Status Atual

- ✅ Todas as dependências do backend instaladas
- ✅ Todas as dependências do frontend instaladas
- ✅ requirements.txt criado para backend
- ✅ Projeto pronto para desenvolvimento

Agora você pode iniciar ambos os servidores!
