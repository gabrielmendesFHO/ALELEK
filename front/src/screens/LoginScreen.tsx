import React, { useState } from 'react';

interface LoginScreenProps {
  onLoginSuccess: (user: { id: number; nome: string; email: string }) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('admin@example.com');
  const [senha, setSenha] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRegistro, setShowRegistro] = useState(false);
  const [registroData, setRegistroData] = useState({
    nome: '',
    email: '',
    senha: '',
    senhaConfirm: '',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          senha,
        }),
      });

      const data = await response.json();

      if (data.autenticado) {
        onLoginSuccess({
          id: data.usuario_id,
          nome: data.nome,
          email: data.email,
        });
      } else {
        setError(data.mensagem || 'Erro ao fazer login');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegistro = async (e: React.FormEvent) => {
    e.preventDefault();

    if (registroData.senha !== registroData.senhaConfirm) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8000/registrar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: registroData.email,
          senha: registroData.senha,
          nome: registroData.nome,
        }),
      });

      if (response.ok) {
        setShowRegistro(false);
        setEmail(registroData.email);
        setSenha(registroData.senha);
        setRegistroData({ nome: '', email: '', senha: '', senhaConfirm: '' });
      } else {
        const data = await response.json();
        setError(data.detail || 'Erro ao registrar');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '12px',
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
  };

  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '32px',
  };

  const titleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
  };

  const subtitleStyle: React.CSSProperties = {
    margin: '8px 0 0',
    fontSize: '14px',
    color: '#666',
  };

  const formStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  };

  const groupStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '13px',
    fontWeight: '600',
    color: '#333',
  };

  const inputStyle: React.CSSProperties = {
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    fontFamily: 'inherit',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '12px',
    borderRadius: '6px',
    border: 'none',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: '#f0f0f0',
    color: '#333',
    marginTop: '8px',
  };

  const errorStyle: React.CSSProperties = {
    padding: '10px 12px',
    borderRadius: '6px',
    background: '#fee',
    color: '#c33',
    fontSize: '13px',
    border: '1px solid #fcc',
  };

  const demoStyle: React.CSSProperties = {
    marginTop: '24px',
    padding: '12px',
    background: '#f9f9f9',
    borderRadius: '6px',
    borderLeft: '3px solid #667eea',
  };

  const demoTitleStyle: React.CSSProperties = {
    margin: '0 0 8px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#333',
  };

  const demoListStyle: React.CSSProperties = {
    margin: 0,
    paddingLeft: '20px',
    fontSize: '12px',
    color: '#666',
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>ValidaDoc</h1>
          <p style={subtitleStyle}>Validação de Documentos com Gemini 1.5 Flash</p>
        </div>

        {!showRegistro ? (
          <>
            <form onSubmit={handleLogin} style={formStyle}>
              <div style={groupStyle}>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  disabled={loading}
                  style={inputStyle}
                />
              </div>

              <div style={groupStyle}>
                <label style={labelStyle}>Senha</label>
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  style={inputStyle}
                />
              </div>

              {error && <div style={errorStyle}>{error}</div>}

              <button type="submit" disabled={loading} style={buttonStyle}>
                {loading ? 'Conectando...' : 'Entrar'}
              </button>
            </form>

            <div style={{ marginTop: '16px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#666' }}>
                Não tem conta?
              </p>
              <button
                type="button"
                onClick={() => setShowRegistro(true)}
                style={secondaryButtonStyle}
              >
                Registrar-se
              </button>
            </div>

            <div style={demoStyle}>
              <p style={demoTitleStyle}>📌 Credenciais de Teste:</p>
              <ul style={demoListStyle}>
                <li><strong>Admin:</strong> admin@example.com / admin123</li>
                <li><strong>User:</strong> user@example.com / user123</li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={handleRegistro} style={formStyle}>
              <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Criar Nova Conta</h3>

              <div style={groupStyle}>
                <label style={labelStyle}>Nome Completo</label>
                <input
                  type="text"
                  value={registroData.nome}
                  onChange={(e) =>
                    setRegistroData({ ...registroData, nome: e.target.value })
                  }
                  placeholder="Seu nome"
                  disabled={loading}
                  style={inputStyle}
                  required
                />
              </div>

              <div style={groupStyle}>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={registroData.email}
                  onChange={(e) =>
                    setRegistroData({ ...registroData, email: e.target.value })
                  }
                  placeholder="seu@email.com"
                  disabled={loading}
                  style={inputStyle}
                  required
                />
              </div>

              <div style={groupStyle}>
                <label style={labelStyle}>Senha</label>
                <input
                  type="password"
                  value={registroData.senha}
                  onChange={(e) =>
                    setRegistroData({ ...registroData, senha: e.target.value })
                  }
                  placeholder="••••••••"
                  disabled={loading}
                  style={inputStyle}
                  required
                />
              </div>

              <div style={groupStyle}>
                <label style={labelStyle}>Confirmar Senha</label>
                <input
                  type="password"
                  value={registroData.senhaConfirm}
                  onChange={(e) =>
                    setRegistroData({
                      ...registroData,
                      senhaConfirm: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  disabled={loading}
                  style={inputStyle}
                  required
                />
              </div>

              {error && <div style={errorStyle}>{error}</div>}

              <button type="submit" disabled={loading} style={buttonStyle}>
                {loading ? 'Registrando...' : 'Criar Conta'}
              </button>

              <button
                type="button"
                onClick={() => setShowRegistro(false)}
                style={secondaryButtonStyle}
              >
                Voltar ao Login
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginScreen;
