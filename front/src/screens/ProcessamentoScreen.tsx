import React from 'react';

interface ResultsScreenProps {
  result: {
    status: string;
    arquivo: string;
    tipo_documento: string;
    dados_extraidos: Record<string, unknown>;
    confianca: number;
    timestamp: string;
  };
  user: { id: number; nome: string; email: string } | null;
  onBack: () => void;
  onLogout: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({
  result,
  user,
  onBack,
  onLogout,
}) => {
  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    background: '#f5f5f5',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  const headerStyle: React.CSSProperties = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '24px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const contentStyle: React.CSSProperties = {
    maxWidth: '900px',
    margin: '32px auto',
    padding: '0 16px',
  };

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '8px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    marginBottom: '24px',
  };

  const successBarStyle: React.CSSProperties = {
    padding: '16px',
    borderRadius: '8px',
    background: '#e8f5e9',
    border: '1px solid #81c784',
    marginBottom: '24px',
    color: '#2e7d32',
  };

  const confianceStyle: React.CSSProperties = {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '12px',
    background: '#e3f2fd',
    color: '#1976d2',
    fontSize: '13px',
    fontWeight: '600',
  };

  const dataGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  };

  const dataItemStyle: React.CSSProperties = {
    padding: '12px',
    background: '#f9f9f9',
    borderRadius: '6px',
    borderLeft: '3px solid #667eea',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '12px',
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginBottom: '4px',
  };

  const valueStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#333',
    fontWeight: '500',
    wordBreak: 'break-word',
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: 'flex',
    gap: '12px',
  };

  const buttonStyle: React.CSSProperties = {
    flex: 1,
    padding: '12px',
    borderRadius: '6px',
    border: 'none',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: '#f0f0f0',
    color: '#333',
  };

  const exportButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    flex: 'unset',
    padding: '8px 16px',
    fontSize: '13px',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={{ margin: 0, fontSize: '20px' }}>ValidaDoc</h1>
          <p style={{ margin: '4px 0 0', fontSize: '12px', opacity: 0.9 }}>
            Resultados da Análise
          </p>
        </div>
        <button
          onClick={onLogout}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Sair
        </button>
      </div>

      <div style={contentStyle}>
        <div style={cardStyle}>
          <div style={successBarStyle}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
              ✓ Documento Processado com Sucesso!
            </div>
            <div style={{ fontSize: '13px' }}>
              Arquivo: <strong>{result.arquivo}</strong>
            </div>
            <div style={{ fontSize: '13px', marginTop: '4px' }}>
              Confiança: <span style={confianceStyle}>{(result.confianca * 100).toFixed(0)}%</span>
            </div>
          </div>

          <h3 style={{ marginTop: 0, marginBottom: '16px', color: '#333' }}>
            Informações Extraídas
          </h3>

          <div style={dataGridStyle}>
            {Object.entries(result.dados_extraidos).map(([key, value]) => (
              <div key={key} style={dataItemStyle}>
                <div style={labelStyle}>{key.replace(/_/g, ' ')}</div>
                <div style={valueStyle}>
                  {typeof value === 'object'
                    ? JSON.stringify(value, null, 2)
                    : String(value || '—')}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '24px', padding: '12px', background: '#f0f4ff', borderRadius: '6px', borderLeft: '3px solid #667eea' }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
              <strong>Processado em:</strong> {new Date(result.timestamp).toLocaleString('pt-BR')}
            </p>
          </div>

          <div style={{ ...buttonGroupStyle, marginTop: '24px' }}>
            <button style={buttonStyle} onClick={onBack}>
              ← Processar Novo Documento
            </button>
            <button
              style={exportButtonStyle}
              onClick={() => {
                const json = JSON.stringify(result, null, 2);
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `resultado-${Date.now()}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              📥 Exportar JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsScreen;
