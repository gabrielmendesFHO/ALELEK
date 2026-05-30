# 🚀 Git & Deployment Guide

## Preparação para Git

O projeto foi configurado com:
- ✅ `.gitignore` - Ignora arquivos sensíveis (`.env`, `node_modules`, `__pycache__`, etc)
- ✅ `.env.example` - Template para variáveis de ambiente
- ✅ `requirements.txt` - Dependências Python atualizadas
- ✅ Remoção de arquivos duplicados

## 📦 Primeiros Passos

### 1. Configurar Ambiente Local

**Backend:**
```bash
cd back
python -m venv .venv
.venv\Scripts\activate  # Windows
# ou: source .venv/bin/activate  # Linux/Mac

pip install -r requirements.txt
cp ../.env.example ../.env  # Configure suas variáveis
python main.py
```

**Frontend:**
```bash
cd front
npm install
npm run dev
```

### 2. Preparar Repositório

```bash
# Remova credentials antigos (se houver)
git rm --cached .env
git rm --cached .venv
git rm --cached front/node_modules

# Estágio de arquivos
git add .
git status  # Verifique se apenas arquivos relevantes estão staged

# Primeiro commit
git commit -m "chore: init validadoc project with setup"
```

### 3. Variáveis de Ambiente

**Necessárias no `.env`:**
```env
# Database
DB_HOST=localhost
DB_NAME=motor_ocr_tcc
DB_USER=root
DB_PASSWORD=sua_senha

# Gemini API (obrigatório)
GEMINI_API_KEY=sua_chave_aqui
```

## 🔒 Segurança

- Nunca faça commit de `.env` (já está em `.gitignore`)
- Revise `.env.example` com valores seguros de exemplo
- Use `.env.local` para configurações específicas de máquina

## 📝 Estrutura

```
tcc-cod/
├── back/              # FastAPI Backend
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   ├── schema.sql
│   └── uploads/
├── front/             # React + Vite Frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── .env.example       # Template de ambiente
├── .gitignore         # Regras de ignorância Git
├── README.md
├── SETUP.md
└── schema.sql
```

## ⚠️ Antes de Fazer Push

1. Remova dados sensíveis: `.env`, senhas, tokens
2. Limpe cache: `git rm --cached <arquivo>`
3. Teste localmente: backend + frontend rodando
4. Revise commits: `git log --oneline`

## 🔗 Deployment (Referência)

Para produção, configure:
- ✅ Database externo (ex: MySQL em RDS)
- ✅ GEMINI_API_KEY segura (secrets manager)
- ✅ CORS apropriado (não `*` em produção)
- ✅ Logging centralizado
