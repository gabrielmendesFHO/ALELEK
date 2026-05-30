# TCC React Application

Projeto React configurado com Vite e TypeScript para o seu TCC.

## 🚀 Funcionalidades Instaladas

- ✅ React 19
- ✅ Vite (construção ultra-rápida)
- ✅ TypeScript (tipagem estática)
- ✅ Desenvolvimento em tempo real com HMR (Hot Module Replacement)

## 📦 Comandos Disponíveis

### Iniciar servidor de desenvolvimento
```bash
npm run dev
```
Abre a aplicação em `http://localhost:3000`

### Compilar para produção
```bash
npm run build
```
Gera a versão otimizada em `dist/`

### Pré-visualizar build de produção
```bash
npm run preview
```

## 📁 Estrutura do Projeto

```
front/
├── src/
│   ├── main.tsx       # Ponto de entrada da aplicação
│   ├── App.tsx        # Componente principal
│   ├── App.css        # Estilos do App
│   └── index.css      # Estilos globais
├── index.html         # HTML principal
├── vite.config.ts     # Configuração do Vite
├── tsconfig.json      # Configuração do TypeScript
└── package.json       # Dependências e scripts
```

## 🎯 Próximos Passos

1. Instale as extensões recomendadas no VS Code:
   - ES7+ React/Redux/React-Native snippets
   - Prettier
   - ESLint

2. Comece a editar `src/App.tsx`

3. Salve os arquivos e veja as mudanças em tempo real no navegador!

## 🔗 Conectando com o Backend

Para se comunicar com o backend Python em `../back/`, você pode usar:

```typescript
const response = await fetch('http://localhost:8000/api/endpoint');
```

Certifique-se de configurar CORS no seu backend Flask/FastAPI.

---

**Criado com ❤️ para seu TCC**
