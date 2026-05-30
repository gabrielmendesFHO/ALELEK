import mysql.connector
from mysql.connector import Error
import os
import bcrypt
import json
from typing import Optional, Any, Dict
from dotenv import load_dotenv

load_dotenv()


def obter_conexao() -> Optional[Any]:
    """
    Estabelece a conexão com o banco de dados MySQL.
    """
    try:
        conexao = mysql.connector.connect(  # type: ignore
            host=os.getenv("DB_HOST", "localhost"),
            database=os.getenv("DB_NAME", "motor_ocr_tcc"),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD", ""),
            use_pure=True
        )

        if conexao.is_connected():  # type: ignore
            return conexao  # type: ignore
    except Error as e:
        print(f"❌ Erro ao conectar no MySQL: {e}")
    return None


def fechar_conexao(conexao: Optional[Any]) -> None:
    """
    Fecha a conexão com o banco de dados, se estiver aberta.
    """
    if conexao and conexao.is_connected():  # type: ignore
        conexao.close()  # type: ignore


# ============================================================
# FUNÇÕES DE AUTENTICAÇÃO E CRIPTOGRAFIA
# ============================================================


def criptografar_senha(senha: str) -> str:
    """
    Criptografa uma senha usando bcrypt.
    """
    salt = bcrypt.gensalt(rounds=10)
    return bcrypt.hashpw(senha.encode("utf-8"), salt).decode("utf-8")


def verificar_senha(senha: str, hash_armazenado: str) -> bool:
    """
    Verifica se a senha corresponde ao hash armazenado.
    """
    return bcrypt.checkpw(senha.encode("utf-8"), hash_armazenado.encode("utf-8"))


def criar_usuario(email: str, senha: str, nome: str, perfil: str = "USER", instituicao_id: int = 1) -> Dict[str, Any]:
    """
    Cria um usuário na tabela `usuarios`.
    """
    conn = obter_conexao()
    if not conn:
        return {"sucesso": False, "mensagem": "Erro ao conectar no banco de dados."}

    cursor = conn.cursor()  # type: ignore
    try:
        cursor.execute("SELECT id FROM usuarios WHERE email = %s", (email,))
        if cursor.fetchone():
            return {"sucesso": False, "mensagem": f"Email {email} já está registrado."}

        senha_hash = criptografar_senha(senha)
        cursor.execute(
            "INSERT INTO usuarios (nome_completo, email, senha_hash, perfil, instituicao_id) VALUES (%s, %s, %s, %s, %s)",
            (nome, email, senha_hash, perfil.upper(), instituicao_id)
        )
        usuario_id = cursor.lastrowid
        conn.commit()  # type: ignore
        return {"sucesso": True, "usuario_id": usuario_id, "mensagem": f"Usuário criado com sucesso! Email: {email}"}
    except Error as e:
        conn.rollback()  # type: ignore
        return {"sucesso": False, "mensagem": f"Erro ao criar usuário: {str(e)}"}
    finally:
        cursor.close()  # type: ignore
        if conn and conn.is_connected():  # type: ignore
            fechar_conexao(conn)


def atualizar_status_documento_erro(documento_id: int, mensagem_erro: str) -> None:
    """
    Atualiza o status de um documento para ERRO e grava uma mensagem.
    """
    conn = obter_conexao()
    if not conn:
        print(f"❌ Erro ao conectar no banco para registrar erro do documento ID {documento_id}")
        return

    cursor = conn.cursor()  # type: ignore
    try:
        # Tentar atualizar tabela moderna `documentos_enviados` se existir
        try:
            cursor.execute(
                "UPDATE documentos_enviados SET status_processamento = %s WHERE id = %s",
                ("ERRO", documento_id)
            )
            conn.commit()  # type: ignore
            print(f"ℹ️ Status do documento_enviado ID {documento_id} atualizado para ERRO.")
            return
        except Error:
            # Fallback para tabela antiga `documentos` (se existir)
            cursor.execute(
                "UPDATE documentos SET status = 'ERRO', mensagem_erro = %s WHERE id = %s",
                (mensagem_erro, documento_id)
            )
            conn.commit()  # type: ignore
            print(f"ℹ️ Status do documento ID {documento_id} atualizado para ERRO (tabela documentos).")
            return
    except Error as e:
        print(f"❌ Erro de banco de dados ao registrar erro do documento: {e}")
        conn.rollback()  # type: ignore
    finally:
        cursor.close()  # type: ignore
        if conn and conn.is_connected():  # type: ignore
            fechar_conexao(conn)


def autenticar_usuario(email: str, senha: str) -> Dict[str, Any]:
    """
    Autentica um usuário com base no email e senha da tabela `usuarios`.
    """
    conn = obter_conexao()
    if not conn:
        return {"autenticado": False, "mensagem": "Erro ao conectar no banco de dados."}

    cursor = conn.cursor()  # type: ignore
    try:
        cursor.execute(
            "SELECT id, nome_completo, email, senha_hash, perfil FROM usuarios WHERE email = %s",
            (email,)
        )
        usuario = cursor.fetchone()
        if not usuario:
            return {"autenticado": False, "mensagem": "Email ou senha incorretos."}

        if verificar_senha(senha, usuario[3]):
            return {
                "autenticado": True,
                "usuario_id": usuario[0],
                "nome": usuario[1],
                "email": usuario[2],
                "perfil": usuario[4]
            }

        return {"autenticado": False, "mensagem": "Email ou senha incorretos."}
    except Error as e:
        return {"autenticado": False, "mensagem": f"Erro na autenticação: {str(e)}"}
    finally:
        cursor.close()  # type: ignore
        if conn and conn.is_connected():  # type: ignore
            fechar_conexao(conn)


def salvar_arquivo_e_registrar_documento(
    usuario_id: int,
    conteudo_arquivo: bytes,
    nome_arquivo: str,
    categoria: str,
    prefixo_ia: bool = False
) -> int:
    """
    Salva o arquivo localmente e registra o documento no banco de dados.
    """
    conn = obter_conexao()
    if not conn:
        raise Exception("Erro ao conectar no banco de dados para registrar documento.")

    os.makedirs("uploads", exist_ok=True)
    caminho_arquivo = f"uploads/{'ia_' if prefixo_ia else ''}{nome_arquivo}"

    cursor = conn.cursor()  # type: ignore
    try:
        with open(caminho_arquivo, "wb") as f:
            f.write(conteudo_arquivo)

        # Tentar inserir na tabela `documentos_enviados` (schema atual do DB)
        try:
            # Precisamos de valores para `inscricao_id` e `solicitado_id`.
            # Criar registros mínimos se não existirem.
            # 1) garantir um `processos_bolsa` existe (se não, criar um genérico)
            cursor.execute("SELECT id FROM processos_bolsa LIMIT 1")
            row = cursor.fetchone()
            if row:
                processo_id = row[0]
            else:
                # criar instituicao caso necessária
                cursor.execute("SELECT id FROM instituicoes LIMIT 1")
                r = cursor.fetchone()
                instituicao_id = r[0] if r else 1
                if not r:
                    cursor.execute("INSERT INTO instituicoes (nome, endereco) VALUES (%s, %s)", ("Instituicao Genérica", ""))
                    instituicao_id = cursor.lastrowid
                cursor.execute("INSERT INTO processos_bolsa (instituicao_id, nome, data_inicio, data_fim) VALUES (%s, %s, %s, %s)", (instituicao_id, "Processo Genérico", '2000-01-01', '2099-12-31'))
                processo_id = cursor.lastrowid

            # 2) garantir um `documentos_solicitados` com o nome da categoria
            cursor.execute("SELECT id FROM documentos_solicitados WHERE nome_documento = %s", (categoria,))
            row = cursor.fetchone()
            if row:
                solicitado_id = row[0]
            else:
                cursor.execute("INSERT INTO documentos_solicitados (processo_id, nome_documento, obrigatorio) VALUES (%s, %s, %s)", (processo_id, categoria, 0))
                solicitado_id = cursor.lastrowid

            # 3) garantir um `candidatos` que corresponda ao usuário (criar se não existir)
            cursor.execute("SELECT nome_completo, email FROM usuarios WHERE id = %s", (usuario_id,))
            user_row = cursor.fetchone()
            nome_usuario = user_row[0] if user_row else None
            email_usuario = user_row[1] if user_row else None

            # Criar tabela `candidatos` se não existir
            cursor.execute("SHOW TABLES LIKE 'candidatos'")
            if not cursor.fetchone():
                cursor.execute(
                    "CREATE TABLE IF NOT EXISTS candidatos (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL UNIQUE, senha VARCHAR(255) NOT NULL, perfil VARCHAR(50) NOT NULL DEFAULT 'USER', criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP)"
                )

            cursor.execute("SELECT id FROM candidatos WHERE email = %s", (email_usuario,))
            row = cursor.fetchone()
            if row:
                candidato_id = row[0]
            else:
                # criar candidatos table entry
                cursor.execute("INSERT INTO candidatos (nome, email, senha, perfil) VALUES (%s, %s, %s, %s)", (nome_usuario or 'Usuário', email_usuario or f'user{usuario_id}@example.com', '', 'USER'))
                candidato_id = cursor.lastrowid

            # 4) criar inscricao vinculando processo e candidato
            cursor.execute("INSERT INTO inscricoes (processo_id, candidato_id, status_geral) VALUES (%s, %s, %s)", (processo_id, candidato_id, 'PENDENTE'))
            inscricao_id = cursor.lastrowid

            # 5) finalmente inserir em documentos_enviados
            cursor.execute(
                "INSERT INTO documentos_enviados (inscricao_id, solicitado_id, membro_id, caminho_arquivo, status_processamento) VALUES (%s, %s, %s, %s, %s)",
                (inscricao_id, solicitado_id, None, caminho_arquivo, 'PROCESSANDO')
            )
            documento_id = cursor.lastrowid
            conn.commit()  # type: ignore
            return documento_id
        except Error:
            # Fallback: se tabela `documentos_enviados` não existir, tentar a tabela `documentos` antiga
            cursor.execute(
                "INSERT INTO documentos (candidato_id, nome_arquivo, caminho_arquivo, categoria, status) VALUES (%s, %s, %s, %s, 'PROCESSANDO')",
                (usuario_id, nome_arquivo, caminho_arquivo, categoria)
            )
            documento_id = cursor.lastrowid
            conn.commit()  # type: ignore
            return documento_id
    except Error as e:
        conn.rollback()  # type: ignore
        raise Exception(f"Erro de banco de dados ao registrar documento: {e}")
    finally:
        cursor.close()  # type: ignore
        if conn and conn.is_connected():  # type: ignore
            fechar_conexao(conn)


def salvar_analise_ocr(documento_id: int, resultado: Dict[str, Any], confianca: float) -> None:
    """
    Salva o resultado da análise OCR e atualiza o status do documento.
    """
    conn = obter_conexao()
    if not conn:
        raise Exception("Erro ao conectar no banco de dados para salvar análise.")

    cursor = conn.cursor()  # type: ignore
    try:
        # Tentar inserir nos campos existentes da tabela `analises_ocr` do DB atual
        try:
            cursor.execute(
                "INSERT INTO analises_ocr (documento_id, dados_extraidos, taxa_confianca, status_auditoria) VALUES (%s, %s, %s, %s)",
                (documento_id, json.dumps(resultado, ensure_ascii=False), confianca, 'PENDENTE')
            )
            # Atualizar status do documento na tabela moderna
            try:
                cursor.execute(
                    "UPDATE documentos_enviados SET status_processamento = %s WHERE id = %s",
                    ('CONCLUIDO', documento_id)
                )
            except Error:
                # Fallback para tabela antiga
                cursor.execute(
                    "UPDATE documentos SET status = 'CONCLUIDO' WHERE id = %s",
                    (documento_id,)
                )
            conn.commit()  # type: ignore
            return
        except Error:
            # Fallback: estrutura antiga `analises_ocr` (resultado, confianca)
            cursor.execute(
                "INSERT INTO analises_ocr (documento_id, resultado, confianca) VALUES (%s, %s, %s)",
                (documento_id, json.dumps(resultado, ensure_ascii=False), confianca)
            )
            cursor.execute(
                "UPDATE documentos SET status = 'CONCLUIDO' WHERE id = %s",
                (documento_id,)
            )
            conn.commit()  # type: ignore
            return
    except Error as e:
        conn.rollback()  # type: ignore
        raise Exception(f"Erro de banco de dados ao salvar análise OCR: {e}")
    finally:
        cursor.close()  # type: ignore
        if conn and conn.is_connected():  # type: ignore
            fechar_conexao(conn)
