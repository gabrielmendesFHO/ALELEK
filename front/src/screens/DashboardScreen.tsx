import { Eye } from "lucide-react";
import { COLORS } from "../constants/colors";
import { Badge } from "../components/Badge";

interface DashboardScreenProps {
  onNavigate: (screen: string) => void;
}

export const DashboardScreen = ({ onNavigate }: DashboardScreenProps) => {
  const stats = [
    { label: "Total de Candidatos",   value: "1.234", color: COLORS.navy  },
    { label: "Em Análise (OCR)",      value: "45",    color: COLORS.blue  },
    { label: "Aprovados",             value: "890",   color: COLORS.green },
    { label: "Reprovados / Pendentes", value: "299",  color: COLORS.red   },
  ];

  const candidates = [
    { name: "Ana Beatriz Silva",      doc: "123.***.***-00", type: "Integral (100%)", status: "approved" as const },
    { name: "Carlos Eduardo Sousa",   doc: "456.***.***-11", type: "Parcial (50%)",   status: "review" as const },
    { name: "Mariana Costa Ferreira", doc: "789.***.***-22", type: "Integral (100%)", status: "approved" as const },
    { name: "João Pedro Santos",      doc: "321.***.***-33", type: "Parcial (50%)",   status: "rejected" as const },
    { name: "Fernanda Lima Rocha",    doc: "654.***.***-44", type: "Integral (100%)", status: "processing" as const },
  ];

  return (
    <div style={{ padding: 32 }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "flex-start", 
        marginBottom: 28 
      }}>
        <div>
          <h1 style={{ 
            margin: 0, 
            fontSize: 22, 
            fontWeight: 700, 
            color: COLORS.gray900 
          }}>
            Dashboard Analítico
          </h1>
          <p style={{ 
            margin: "4px 0 0", 
            fontSize: 14, 
            color: COLORS.gray500 
          }}>
            Visão geral do processo seletivo em vigor.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => onNavigate("envio")}
            style={{
              padding: "9px 18px",
              borderRadius: 8,
              border: `1.5px solid ${COLORS.gray200}`,
              background: COLORS.white,
              color: COLORS.gray700,
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Novo Processo
          </button>
          <button
            onClick={() => onNavigate("envio")}
            style={{
              padding: "9px 18px",
              borderRadius: 8,
              border: "none",
              background: COLORS.navy,
              color: COLORS.white,
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Analisar Candidato
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(4, 1fr)", 
        gap: 16, 
        marginBottom: 28 
      }}>
        {stats.map((s, i) => (
          <div
            key={i}
            style={{
              background: COLORS.white,
              borderRadius: 12,
              border: `1px solid ${COLORS.gray200}`,
              padding: "20px 24px",
            }}
          >
            <p style={{ 
              margin: 0, 
              fontSize: 11, 
              fontWeight: 600, 
              color: COLORS.gray500,
              textTransform: "uppercase" as const, 
              letterSpacing: 0.5 
            }}>
              {s.label}
            </p>
            <p style={{ 
              margin: "10px 0 0", 
              fontSize: 34, 
              fontWeight: 700, 
              color: s.color, 
              lineHeight: 1 
            }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ 
        background: COLORS.white, 
        borderRadius: 12, 
        border: `1px solid ${COLORS.gray200}`, 
        overflow: "hidden" as const 
      }}>
        <div style={{ 
          padding: "20px 24px", 
          borderBottom: `1px solid ${COLORS.gray100}` 
        }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: 16, 
            fontWeight: 600, 
            color: COLORS.gray900 
          }}>
            Últimas Análises
          </h2>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" as const }}>
          <thead>
            <tr style={{ background: COLORS.gray50 }}>
              {["Nome do Candidato", "NIF/Documento", "Tipo de Bolsa", "Estatuto", "Ação"].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      padding: "10px 24px",
                      textAlign: "left" as const,
                      fontSize: 11,
                      fontWeight: 600,
                      color: COLORS.gray500,
                      textTransform: "uppercase" as const,
                      letterSpacing: 0.4,
                    }}
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {candidates.map((c, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${COLORS.gray100}` }}>
                <td style={{ 
                  padding: "14px 24px", 
                  fontSize: 14, 
                  fontWeight: 500, 
                  color: COLORS.gray900 
                }}>
                  {c.name}
                </td>
                <td style={{ 
                  padding: "14px 24px", 
                  fontSize: 13, 
                  color: COLORS.gray600, 
                  fontFamily: "monospace" 
                }}>
                  {c.doc}
                </td>
                <td style={{ 
                  padding: "14px 24px", 
                  fontSize: 14, 
                  color: COLORS.gray600 
                }}>
                  {c.type}
                </td>
                <td style={{ padding: "14px 24px" }}>
                  <Badge status={c.status} />
                </td>
                <td style={{ padding: "14px 24px" }}>
                  <button
                    onClick={() => onNavigate("auditoria")}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 6,
                      border: `1px solid ${COLORS.gray200}`,
                      background: COLORS.white,
                      color: COLORS.gray700,
                      fontSize: 13,
                      cursor: "pointer",
                      display: "inline-flex" as const,
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Eye size={14} /> Ver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
