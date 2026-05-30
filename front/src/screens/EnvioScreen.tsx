import React, { useState } from 'react';

interface DocumentUploadScreenProps {
  user: { id: number; nome: string; email: string };
  onLogout: () => void;
  onDocumentProcessed: (result: any) => void;
}

const DOCUMENT_TYPES = [
  { value: 'CNH', label: 'CNH', description: 'Carteira Nacional de Habilitação' },
  { value: 'RESIDENCIA', label: 'Comprovante de Residência', description: 'Água, luz, internet, etc.' },
  { value: 'HOLERITE', label: 'Holerite/Contracheque', description: 'Comprovante de renda' },
  { value: 'RG', label: 'RG', description: 'Registro Geral' },
  { value: 'OUTRO', label: 'Outro', description: 'Outros documentos' },
];

const DocumentUploadScreen: React.FC<DocumentUploadScreenProps> = ({
  user,
  onLogout,
  onDocumentProcessed,
}) => {
  const [selectedType, setSelectedType] = useState('CNH');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    const tiposValidos = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!tiposValidos.includes(file.type)) {
      setError('Tipo de arquivo não suportado. Use PDF ou imagem.');
      return;
    }

    setSelectedFile(file);
    setError('');

    // Criar preview para imagens
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setError('Selecione um arquivo');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('arquivo', selectedFile);
      formData.append('tipo_documento', selectedType);
      formData.append('usuario_id', user.id.toString());

      const response = await fetch('http://localhost:8000/validar-documento', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        // Tenta extrair a mensagem de erro da API
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail || `Erro ao processar documento (HTTP ${response.status})`;
        throw new Error(errorMessage);
      }

      const result = await response.json();
      onDocumentProcessed(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro inesperado');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
    maxWidth: '800px',
    margin: '32px auto',
    padding: '0 16px',
  };

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '8px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  };

  const typeGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '12px',
    marginBottom: '24px',
  };

  const typeButtonStyle = (selected: boolean): React.CSSProperties => ({
    padding: '12px',
    border: selected ? '2px solid #667eea' : '1px solid #ddd',
    borderRadius: '6px',
    background: selected ? '#f0f4ff' : 'white',
    cursor: 'pointer',
    textAlign: 'center',
    fontSize: '13px',
    fontWeight: '500',
    color: selected ? '#667eea' : '#333',
    transition: 'all 0.2s',
  });

  const uploadAreaStyle: React.CSSProperties = {
    border: '2px dashed #667eea',
    borderRadius: '8px',
    padding: '32px',
    textAlign: 'center',
    cursor: 'pointer',
    marginBottom: '24px',
    background: '#f9f9ff',
  };

  const previewStyle: React.CSSProperties = {
    marginBottom: '24px',
    padding: '16px',
    background: '#f5f5f5',
    borderRadius: '6px',
    textAlign: 'center',
  };

  const previewImageStyle: React.CSSProperties = {
    maxWidth: '100%',
    maxHeight: '200px',
    borderRadius: '4px',
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    borderRadius: '6px',
    border: 'none',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  };

  const errorStyle: React.CSSProperties = {
    padding: '12px',
    borderRadius: '6px',
    background: '#fee',
    color: '#c33',
    fontSize: '13px',
    border: '1px solid #fcc',
    marginBottom: '16px',
  };

  const infoStyle: React.CSSProperties = {
    padding: '12px',
    borderRadius: '6px',
    background: '#eff',
    color: '#333',
    fontSize: '13px',
    border: '1px solid #cfc',
    marginBottom: '16px',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={{ margin: 0, fontSize: '20px' }}>ValidaDoc</h1>
          <p style={{ margin: '4px 0 0', fontSize: '12px', opacity: 0.9 }}>
            Bem-vindo, {user.nome}!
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
          <h2 style={{ marginTop: 0, marginBottom: '24px', color: '#333' }}>
            Upload de Documento
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', color: '#333' }}>
                Tipo de Documento
              </label>
              <div style={typeGridStyle}>
                {DOCUMENT_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setSelectedType(type.value)}
                    style={typeButtonStyle(selectedType === type.value)}
                    title={type.description}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', color: '#333' }}>
                Selecione um arquivo
              </label>

              <div style={uploadAreaStyle}>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                  onChange={handleFileSelect}
                  id="file-input"
                  style={{ display: 'none' }}
                />
                <label
                  htmlFor="file-input"
                  style={{ cursor: 'pointer', display: 'block' }}
                >
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>📎</div>
                  <div style={{ color: '#667eea', fontWeight: '600', marginBottom: '4px' }}>
                    Clique para selecionar
                  </div>
                  <div style={{ color: '#666', fontSize: '12px' }}>
                    ou arraste um arquivo aqui
                  </div>
                  <div style={{ color: '#999', fontSize: '11px', marginTop: '8px' }}>
                    PDF ou Imagem (JPG, PNG, GIF, WebP)
                  </div>
                </label>
              </div>

              {selectedFile && (
                <div style={infoStyle}>
                  ✓ Arquivo selecionado: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(0)} KB)
                </div>
              )}

              {preview && (
                <div style={previewStyle}>
                  <img src={preview} alt="Preview" style={previewImageStyle} />
                </div>
              )}

              {error && <div style={errorStyle}>{error}</div>}

              <button
                type="submit"
                disabled={!selectedFile || loading}
                style={{
                  ...buttonStyle,
                  opacity: !selectedFile || loading ? 0.6 : 1,
                  cursor: !selectedFile || loading ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? 'Processando...' : 'Analisar Documento com Gemini 1.5 Flash'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DocumentUploadScreen;
