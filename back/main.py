"""
TCC - Sistema de Validação de Documentos com Gemini 1.5 Flash
Backend Python com FastAPI + Google Gemini 1.5 Flash
"""

import os
# Forçar o uso da implementação Python do Protocol Buffers para evitar o erro
# "TypeError: Metaclasses with custom tp_new are not supported".
# Este é um problema conhecido com algumas versões do Protobuf e Python.
os.environ['PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION'] = 'python'

import json
import base64
from datetime import datetime
from typing import Optional, Any
from enum import Enum

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai  # type: ignore
from dotenv import load_dotenv

# Carregar funções do banco de dados
from database import (
    autenticar_usuario,
    criar_usuario,
    salvar_arquivo_e_registrar_documento,
    salvar_analise_ocr,
    atualizar_status_documento_erro
)
# Carregar variáveis de ambiente
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("❌ GEMINI_API_KEY não configurada no arquivo .env")

genai.configure(api_key=GEMINI_API_KEY)  # type: ignore
model = genai.GenerativeModel("gemini-2.5-flash")  # type: ignore

# ============================================================
# CONFIGURAÇÃO DO FASTAPI
# ============================================================

app = FastAPI(
    title="ValidaDoc - Gemini 1.5 Flash",
    description="Sistema de validação de documentos com IA",
    version="2.0.0"
)

# Habilitar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Criar pasta de uploads
os.makedirs("uploads", exist_ok=True)

# ============================================================
# MODELOS PYDANTIC
# ============================================================

class TipoDocumento(str, Enum):
    """Tipos de documentos suportados"""
    CNH = "CNH"
    RESIDENCIA = "RESIDENCIA"
    HOLERITE = "HOLERITE"
    RG = "RG"
    OUTRO = "OUTRO"


class LoginRequest(BaseModel):
    """Request para login"""
    email: str
    senha: str


class RegistrarRequest(BaseModel):
    """Request para registrar novo usuário"""
    email: str
    senha: str
    nome: str


class LoginResponse(BaseModel):
    """Response para login"""
    autenticado: bool
    usuario_id: Optional[int] = None
    nome: Optional[str] = None
    email: Optional[str] = None
    mensagem: str = ""


class DocumentoResponse(BaseModel):
    """Response para validação de documento"""
    status: str
    arquivo: str
    tipo_documento: str
    dados_extraidos: dict[str, Any]
    confianca: float
    timestamp: str


# ============================================================
# UTILITÁRIOS
# ============================================================

def extrair_base64_de_arquivo(conteudo: bytes, extensao: str) -> str:
    """Converte arquivo para base64 para enviar ao Gemini"""
    return base64.standard_b64encode(conteudo).decode("utf-8")


def determinar_mime_type(extensao: str) -> str:
    """Retorna MIME type correto para o arquivo"""
    mime_types: dict[str, str] = {
        "pdf": "application/pdf",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "png": "image/png",
        "gif": "image/gif",
        "webp": "image/webp"
    }
    return mime_types.get(extensao.lower(), "application/octet-stream")


def criar_prompt_extracao(tipo: str) -> str:
    """Cria prompt específico para cada tipo de documento"""
    
    prompts: dict[str, str] = {
        "CNH": """
Você é um especialista em análise de CNH (Carteira Nacional de Habilitação).
Analise a imagem da CNH e extraia os seguintes dados:
- Nome completo do titular
- Número da CNH
- Data de nascimento
- Data de validade
- Categoria(s) de habilitação
- Número do CPF (se visível)

Avalie também:
- Legibilidade do documento (0-100%)
- Se o documento está válido ou expirado
- Qualidade geral da imagem

Retorne APENAS em JSON válido com as chaves: nome, numero_cnh, data_nascimento, data_validade, categorias, cpf, legibilidade, status_validade, qualidade_imagem
        """,
        
        "RESIDENCIA": """
Você é um especialista em análise de comprovantes de residência.
Analise a imagem do documento e extraia:
- Nome do titular
- Endereço completo (rua, número, complemento, bairro, cidade, estado)
- CEP
- Data do documento
- Tipo de comprovante (conta de água, luz, internet, etc)

Avalie:
- Legibilidade do documento (0-100%)
- Se o documento está dentro do período válido (menos de 3 meses)
- Qualidade geral da imagem

Retorne APENAS em JSON válido com as chaves: nome, endereco, cep, data_documento, tipo_comprovante, legibilidade, documento_valido, qualidade_imagem
        """,
        
        "HOLERITE": """
Você é um especialista em análise de holerites/contracheques.
Analise a imagem e extraia:
- Nome do funcionário
- Número de matrícula
- Empresa/Empregador
- Salário bruto
- Salário líquido
- Período de competência
- Data de emissão

Avalie:
- Legibilidade (0-100%)
- Se os dados estão legíveis e completos
- Qualidade da imagem

Retorne APENAS em JSON válido com as chaves: nome, matricula, empresa, salario_bruto, salario_liquido, periodo_competencia, data_emissao, legibilidade, dados_completos, qualidade_imagem
        """,
        
        "RG": """
Você é um especialista em análise de RG (Registro Geral).
Analise a imagem do RG e extraia:
- Nome completo
- Data de nascimento
- Filiação
- Número do RG
- Órgão expedidor e UF
- Data de expedição
- Número do CPF

Avalie:
- Legibilidade (0-100%)
- Qualidade da imagem
- Se o documento está íntegro

Retorne APENAS em JSON válido com as chaves: nome, data_nascimento, filiacao, numero_rg, orgao_expedidor, data_expedicao, cpf, legibilidade, qualidade_imagem, documento_integro
        """,
        
        "OUTRO": """
Você é um especialista geral em análise de documentos.
Analise a imagem do documento e extraia:
- Todos os dados de identificação visíveis
- Tipo de documento (se possível identificar)
- Datas relevantes
- Números de identificação

Avalie:
- Legibilidade (0-100%)
- Qualidade da imagem

Retorne em JSON válido com todos os dados extraídos que conseguir identificar, incluindo as chaves: legibilidade, qualidade_imagem, tipo_identificado
        """
    }
    
    return prompts.get(tipo, prompts["OUTRO"])


# ============================================================
# ROTAS DE SAÚDE E DEBUG
# ============================================================

@app.get("/health")
async def health_check():
    """Verifica se a API está ativa"""
    return {
        "status": "ok",
        "api": "ValidaDoc - Gemini 1.5 Flash",
        "timestamp": datetime.now().isoformat()
    }


@app.post("/teste-gemini")
async def testar_gemini() -> dict[str, Any]:
    """Testa conexão com Gemini API"""
    try:
        response = model.generate_content("Responda com: Gemini 1.5 Flash está funcionando!")  # type: ignore
        return {
            "status": "sucesso",
            "resposta": response.text,  # type: ignore
            "modelo": "gemini-1.5-flash"
        }
    except Exception as e:
        return {
            "status": "erro",
            "mensagem": str(e)
        }


# ============================================================
# ROTAS DE AUTENTICAÇÃO (SIMPLIFICADA)
# ============================================================

@app.post("/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    """Endpoint de autenticação de usuários com banco de dados."""
    resultado = autenticar_usuario(credentials.email, credentials.senha)

    if resultado.get("autenticado"):
        return LoginResponse(
            autenticado=True,
            usuario_id=resultado.get("usuario_id"),
            nome=resultado.get("nome"),
            email=credentials.email,
            mensagem="Login realizado com sucesso!"
        )
    else:
        raise HTTPException(
            status_code=401,
            detail=resultado.get("mensagem", "Email ou senha inválidos")
        )


@app.post("/registrar")
async def registrar(request: RegistrarRequest) -> dict[str, Any]:
    """Endpoint para registrar novo usuário (com banco de dados)."""
    resultado = criar_usuario(
        email=request.email,
        senha=request.senha,
        nome=request.nome,
        perfil="USER"  # Perfil padrão para novos registros
    )

    if not resultado.get("sucesso"):
        raise HTTPException(status_code=400, detail=resultado.get("mensagem"))

    return {
        "status": "sucesso",
        "mensagem": resultado.get("mensagem"),
        "usuario_id": resultado.get("usuario_id")
    }


# ============================================================
# ROTA PRINCIPAL: VALIDAÇÃO DE DOCUMENTO COM GEMINI
# ============================================================

@app.post("/validar-documento", response_model=DocumentoResponse)
async def validar_documento(
    arquivo: UploadFile = File(...),
    tipo_documento: TipoDocumento = Form(TipoDocumento.OUTRO),
    usuario_id: int = Form(...)
):
    """
    Valida documento usando Gemini 1.5 Flash.
    Suporta PDF e imagens (JPG, PNG, GIF, WebP).
    """
    
    # Validar extensão
    nome_arquivo = arquivo.filename or "documento"
    extensao = nome_arquivo.split(".")[-1].lower()
    
    extensoes_validas = ["pdf", "jpg", "jpeg", "png", "gif", "webp"]
    if extensao not in extensoes_validas:
        raise HTTPException(
            status_code=400,
            detail=f"Tipo de arquivo não suportado. Use: {', '.join(extensoes_validas)}"
        )
    
    documento_id: Optional[int] = None
    try:
        # Ler conteúdo do arquivo
        conteudo = await arquivo.read()
        
        if not conteudo:
            raise HTTPException(status_code=400, detail="Arquivo vazio")

        # 1. Salvar arquivo e registrar no banco de dados
        documento_id = salvar_arquivo_e_registrar_documento(
            usuario_id=usuario_id,
            conteudo_arquivo=conteudo,
            nome_arquivo=nome_arquivo,
            categoria=tipo_documento.value
        )

        # Preparar dados para Gemini
        mime_type = determinar_mime_type(extensao)
        data_base64 = extrair_base64_de_arquivo(conteudo, extensao)
        
        # Criar prompt específico para o tipo de documento
        prompt = criar_prompt_extracao(tipo_documento.value)
        
        # Enviar para Gemini 1.5 Flash
        print(f"📤 Enviando {nome_arquivo} ({tipo_documento.value}) para Gemini 1.5 Flash...")
        
        # Preparar parte do arquivo
        parte_arquivo: dict[str, str] = {
            "mime_type": mime_type,
            "data": data_base64
        }
        
        # Chamar Gemini
        response = model.generate_content([prompt, parte_arquivo])  # type: ignore
        
        # Extrair resposta
        resposta_texto = response.text.strip()  # type: ignore
        
        # Limpar resposta (remover blocos markdown se houver)
        if "```json" in resposta_texto:
            resposta_texto = resposta_texto.split("```json")[1].split("```")[0].strip()
        elif "```" in resposta_texto:
            resposta_texto = resposta_texto.split("```")[1].split("```")[0].strip()
        
        # Fazer parse do JSON
        dados_extraidos: dict[str, Any] = json.loads(resposta_texto)
        
        # Calcular confiança baseado na legibilidade
        legibilidade = dados_extraidos.get("legibilidade", 50)
        if isinstance(legibilidade, str):
            try:
                legibilidade = int(legibilidade.split("%")[0])
            except:
                legibilidade = 50
        
        confianca = legibilidade / 100

        # 2. Salvar resultado da análise no banco
        salvar_analise_ocr(
            documento_id=documento_id,
            resultado=dados_extraidos,
            confianca=confianca
        )

        print(f"✅ Documento (ID: {documento_id}) processado e salvo com sucesso! Confiança: {confianca:.2%}")

        return DocumentoResponse(
            status="sucesso",
            arquivo=nome_arquivo,
            tipo_documento=tipo_documento.value,
            dados_extraidos=dados_extraidos,
            confianca=confianca,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        error_message = str(e)
        print(f"❌ Erro ao processar documento: {error_message}")

        # Se o documento foi criado no banco, atualiza o status para ERRO
        if documento_id:
            atualizar_status_documento_erro(documento_id, error_message)

        # Re-lança a exceção para o FastAPI tratar
        if isinstance(e, HTTPException):
            raise e
        elif isinstance(e, json.JSONDecodeError):
             raise HTTPException(
                status_code=500, detail=f"Erro ao processar resposta da IA: {error_message}"
            )
        else:
            raise HTTPException(
                status_code=500, detail=f"Erro ao processar documento: {error_message}"
            )


# ============================================================
# ROTA ADICIONAL: PROCESSAR MÚLTIPLOS DOCUMENTOS
# ============================================================

@app.post("/validar-lote")
async def validar_lote(arquivos: list[UploadFile] = File(...)) -> dict[str, Any]:
    """
    Processa múltiplos documentos em lote.
    Retorna array com resultados de cada documento.
    """
    resultados: list[Any] = []
    
    for arquivo in arquivos:
        try:
            # Tentar processar como CNH primeiro, se falhar tenta como OUTRO
            resultado = await validar_documento(arquivo, TipoDocumento.CNH)
            resultados.append(resultado)
        except HTTPException:
            # Se falhar, tentar como OUTRO
            try:
                await arquivo.seek(0)
                resultado = await validar_documento(arquivo, TipoDocumento.OUTRO)
                resultados.append(resultado)
            except HTTPException as e:
                resultados.append({
                    "status": "erro",
                    "arquivo": arquivo.filename,
                    "mensagem": f"Falhou como CNH e como OUTRO. Erro: {e.detail}"
                })
    
    return {
        "status": "processado",
        "total": len(arquivos),
        "sucesso": len([r for r in resultados if r.get("status") == "sucesso"]),
        "resultados": resultados
    }


if __name__ == "__main__":
    import uvicorn
    print("🚀 Iniciando ValidaDoc com Gemini 1.5 Flash...")
    print(f"📍 API disponível em: http://localhost:8000")
    print(f"📚 Documentação: http://localhost:8000/docs")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)  # type: ignore
