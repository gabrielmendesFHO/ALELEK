# ValidaDoc - Validação de Documentos com Gemini 1.5 Flash

> Sistema moderno de análise e validação de documentos usando Google Gemini 1.5 Flash

## ✨ Características Principais

- 🤖 **Gemini 1.5 Flash** - Processamento inteligente de documentos via IA
- 📱 **Interface Moderna** - React + TypeScript + Vite
- ⚡ **Rápido e Leve** - Sem dependências pesadas (OpenCV, Tesseract, etc)
- 📄 **Multi-formato** - PDF, JPG, PNG, GIF, WebP
- 🔐 **Autenticação Integrada** - Sistema de login/registro
- 📊 **Exportação de Dados** - JSON com dados extraídos

## 🚀 Quick Start

```bash
# 1. Backend
cd back
pip install -r requirements.txt
# Configure: cp .env.example .env (adicione GEMINI_API_KEY)
python main.py

# 2. Frontend (em outro terminal)
cd front
npm install
npm run dev
```

Acesse: **http://localhost:5173**

## 📋 Documentos Suportados

| Tipo | Dados Extraídos |
|------|-----------------|
| **CNH** | Nome, Número CNH, CPF, Data de Validade |
| **Residência** | Nome, Endereço, CEP, Data |
| **Holerite** | Nome, Salário, Matrícula, Empresa |
| **RG** | Nome, Data Nascimento, CPF |
| **Outros** | Extração genérica de dados |

## 🔑 Credenciais de Teste

```
Email: admin@example.com
Senha: admin123
```

## 📚 Documentação Completa

Veja [SETUP.md](./SETUP.md) para:
- Configuração detalhada
- Endpoints da API
- Formato de respostas
- Troubleshooting

## 🛠️ Stack Técnico

**Backend:**
- FastAPI (Python web framework)
- Google Gemini 1.5 Flash API
- Uvicorn (servidor ASGI)

**Frontend:**
- React 19
- TypeScript
- Vite
- Fetch API

## 📡 API Endpoints

```bash
# Testar conexão
curl http://localhost:8000/health

# Documentação interativa
http://localhost:8000/docs
```

## 🎯 Fluxo de Uso

1. **Login** com suas credenciais
2. **Selecione** tipo de documento e faça upload
3. **Aguarde** processamento do Gemini 1.5 Flash
4. **Visualize** dados extraídos
5. **Exporte** como JSON (opcional)

## ⚙️ Configuração

### Chave Gemini

1. Acesse: https://ai.google.dev
2. Crie uma API Key
3. Adicione em `back/.env`:

```env
GEMINI_API_KEY=sua_chave_aqui
```

## 📦 Tamanho do Projeto

- **Backend:** ~50KB (apenas essencial)
- **Frontend:** ~200KB (Vite + React)
- **Dependências:** Mínimas (FastAPI, Gemini API, Vite)

## 🚀 Deploy

### Backend (Render/Railway/Heroku)
```bash
uvicorn back.main:app --host 0.0.0.0 --port 8000
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy pasta dist/
```

## 📄 Licença

MIT - Uso livre para fins educacionais e comerciais

## 🆘 Suporte

- Documentação: Ver SETUP.md
- API Docs: http://localhost:8000/docs
- Issues: Abra uma issue no repositório

---

