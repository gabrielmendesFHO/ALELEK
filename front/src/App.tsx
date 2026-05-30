import React, { useState } from 'react';
import "./index.css";
import LoginScreen from './screens/LoginScreen';
import DocumentUploadScreen from './screens/EnvioScreen';
import ResultsScreen from './screens/ProcessamentoScreen';

type Screen = 'login' | 'upload' | 'results';

interface User {
  id: number;
  nome: string;
  email: string;
}

interface DocumentResult {
  status: string;
  arquivo: string;
  tipo_documento: string;
  dados_extraidos: Record<string, unknown>;
  confianca: number;
  timestamp: string;
}

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [user, setUser] = useState<User | null>(null);
  const [lastResult, setLastResult] = useState<DocumentResult | null>(null);

  const handleLoginSuccess = (userData: User) => {
    setUser(userData);
    setCurrentScreen('upload');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentScreen('login');
  };

  const handleDocumentProcessed = (result: DocumentResult) => {
    setLastResult(result);
    setCurrentScreen('results');
  };

  const handleBackToUpload = () => {
    setCurrentScreen('upload');
  };

  return (
    <div className="app">
      {currentScreen === 'login' && (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}

      {currentScreen === 'upload' && user && (
        <DocumentUploadScreen
          user={user}
          onLogout={handleLogout}
          onDocumentProcessed={handleDocumentProcessed}
        />
      )}

      {currentScreen === 'results' && lastResult && (
        <ResultsScreen
          result={lastResult}
          user={user}
          onBack={handleBackToUpload}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
