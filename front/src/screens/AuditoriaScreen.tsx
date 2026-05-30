import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { COLORS } from "../constants/colors";

interface AuditoriaScreenProps {
  onNavigate: (screen: string) => void;
}

export const AuditoriaScreen = ({ onNavigate }: AuditoriaScreenProps) => {
  const [toast, setToast] = useState<string | null>(null);

  const fire = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div style={{ padding: 32, maxWidth: 1020 }}>
      {/* Header */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "flex-start", 
        marginBottom: 24 
      }}>
        <div>
          <h1 style={{ 
            margin: 0, 
            fontSize: 22, 
            fontWeight: 700, 
            color: COLORS.gray900 
          }}>
            Resultado da Auditoria
          </h1>
          <p style={{ 
            margin: "4px 0 0", 
            fontSize: 14, 
            color: COLORS.gray500 
          }}>
            Relatório gerado automaticamente via Extração de Informação (OCR).
          </p>
        </div>
        <div style={{ 
          display: "inline-flex", 
          alignItems: "center", 
          gap: 8,
          padding: "9px 20px", 
          borderRadius: 99,
          border: `2px solid ${COLORS.red}`, 
          color: COLORS.red,
          fontSize: 14, 
          fontWeight: 700, 
          background: COLORS.redLight 
        }}>
          <span style={{ 
            width: 10, 
            height: 10, 
            borderRadius: "50%", 
            background: COLORS.red 
          }} />
          Não Apto
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ 
          padding: "14px 18px", 
          borderRadius: 10, 
          marginBottom: 20,
          background: COLORS.greenLight, 
          border: `1px solid ${COLORS.green}`,
          color: COLORS.greenDark, 
          fontSize: 14, 
          fontWeight: 500,
          display: "flex", 
          alignItems: "center", 
          gap: 10 
        }}>
          <CheckCircle2 size={18} /> {toast}
        </div>
      )}

      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "1fr 340px", 
        gap: 20 
      }}>
        {/* Left */}
        <div style={{ 
          display: "flex", 
          flexDirection: "column" as const, 
          gap: 16 
        }}>
          {/* Dados pessoais */}
          <div style={{ 
            background: COLORS.white, 
            borderRadius: 12,
            border: `1px solid ${COLORS.gray200}`, 
            padding: "24px" 
          }}>
            <h2 style={{ 
              margin: "0 0 20px", 
              fontSize: 16, 
              fontWeight: 700, 
              color: COLORS.gray900 
            }}>
              Dados Pessoais (Extraídos do Documento)
            </h2>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "1fr 1fr", 
              gap: 20 
            }}>
              {[
                { label: "Nome Completo", value: "Carlos Eduardo Sousa", mono: false },
                { label: "NIF / Documento", value: "456.789.123-11", mono: true },
              ].map((field) => (
                <div key={field.label}>
                  <p style={{ 
                    margin: 0, 
                    fontSize: 11, 
                    fontWeight: 600, 
                    color: COLORS.gray400,
                    textTransform: "uppercase" as const, 
                    letterSpacing: 0.5 
                  }}>
                    {field.label}
                  </p>
                  <p style={{ 
                    margin: "5px 0 0", 
                    fontSize: 15, 
                    fontWeight: 500,
                    color: COLORS.gray900, 
                    fontFamily: field.mono ? "monospace" : "inherit" 
                  }}>
                    {field.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Análise financeira */}
          <div style={{ 
            background: COLORS.white, 
            borderRadius: 12,
            border: `1px solid ${COLORS.gray200}`,
            borderLeft: `4px solid ${COLORS.blue}`,
            padding: "24px" 
          }}>
            <h2 style={{ 
              margin: "0 0 20px", 
              fontSize: 16, 
              fontWeight: 700, 
              color: COLORS.gray900 
            }}>
              Análise Financeira (Extraído do Recibo)
            </h2>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(3, 1fr)", 
              gap: 20 
            }}>
              {[
                { label: "Rendimento Bruto", value: "4.500,00 R$", highlight: false },
                { label: "Membros do Agregado", value: "3", highlight: false },
                { label: "Rendimento Per Capita", value: "1.500,00 R$", highlight: true },
              ].map((f) => (
                <div key={f.label}>
                  <p style={{ 
                    margin: 0, 
                    fontSize: 11, 
                    fontWeight: 600, 
                    color: COLORS.gray400,
                    textTransform: "uppercase" as const, 
                    letterSpacing: 0.5 
                  }}>
                    {f.label}
                  </p>
                  <p style={{ 
                    margin: "5px 0 0", 
                    fontSize: 20, 
                    fontWeight: 700,
                    color: f.highlight ? COLORS.red : COLORS.gray900 
                  }}>
                    {f.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right – Parecer */}
        <div style={{ 
          background: COLORS.white, 
          borderRadius: 12,
          border: `1px solid ${COLORS.gray200}`, 
          padding: "24px",
          display: "flex", 
          flexDirection: "column" as const, 
          gap: 14 
        }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: 16, 
            fontWeight: 700, 
            color: COLORS.gray900 
          }}>
            Parecer do Sistema
          </h2>

          <div style={{ 
            background: COLORS.redLight, 
            borderRadius: 8,
            border: `1px solid #fca5a5`, 
            padding: "14px 16px" 
          }}>
            <p style={{ 
              margin: "0 0 6px", 
              fontSize: 13, 
              fontWeight: 700, 
              color: COLORS.redDark 
            }}>
              Motivo da recusa:
            </p>
            <p style={{ 
              margin: 0, 
              fontSize: 13, 
              color: COLORS.red, 
              lineHeight: 1.55 
            }}>
              Rendimento per capita (1.500 R$) ultrapassa o limite máximo estipulado
              para bolsa parcial (1.412 R$).
            </p>
          </div>

          <div style={{ 
            background: COLORS.amberLight, 
            borderRadius: 8,
            border: `1px solid #fcd34d`, 
            padding: "14px 16px" 
          }}>
            <p style={{ 
              margin: "0 0 8px", 
              fontSize: 13, 
              fontWeight: 700, 
              color: COLORS.amberDark 
            }}>
              Inconsistências:
            </p>
            <ul style={{ 
              margin: 0, 
              padding: "0 0 0 16px", 
              fontSize: 13,
              color: COLORS.amberDark, 
              lineHeight: 1.8 
            }}>
              <li>A morada do comprovativo diverge do registo.</li>
              <li>Data do recibo ilegível num dos ficheiros.</li>
            </ul>
          </div>

          <div style={{ 
            display: "flex", 
            flexDirection: "column" as const, 
            gap: 10, 
            marginTop: 4 
          }}>
            <button
              onClick={() => 
                fire("Reprovação confirmada. Candidato notificado automaticamente.")
              }
              style={{
                padding: "11px",
                borderRadius: 8,
                border: `2px solid ${COLORS.red}`,
                background: COLORS.white,
                color: COLORS.red,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Confirmar Reprovação
            </button>
            <button
              onClick={() => 
                fire("Candidato aprovado manualmente por exceção.")
              }
              style={{
                padding: "11px",
                borderRadius: 8,
                border: "none",
                background: COLORS.navy,
                color: COLORS.white,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Aprovar Manualmente (Exceção)
            </button>
            <button
              onClick={() => onNavigate("envio")}
              style={{
                padding: "11px",
                borderRadius: 8,
                border: `2px solid ${COLORS.blue}`,
                background: COLORS.white,
                color: COLORS.blue,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Solicitar Novos Documentos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
