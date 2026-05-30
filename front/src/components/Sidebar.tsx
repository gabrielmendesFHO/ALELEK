import { 
  LayoutDashboard, 
  FileText, 
  Upload, 
  LogOut,
  RefreshCw,
  LucideIcon
} from "lucide-react";
import { COLORS } from "../constants/colors";

interface SidebarProps {
  current: string;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
}

export const Sidebar = ({ current, onNavigate, onLogout }: SidebarProps) => {
  const nav: Array<{ id: string; Icon: LucideIcon; label: string }> = [
    { id: "dashboard",     Icon: LayoutDashboard, label: "Dashboard" },
    { id: "envio",         Icon: Upload,          label: "Enviar Docs." },
    { id: "processamento", Icon: RefreshCw,       label: "Processamento" },
    { id: "auditoria",     Icon: FileText,        label: "Auditoria" },
  ];

  return (
    <div style={{ 
      width: 220, 
      background: COLORS.navy, 
      display: "flex", 
      flexDirection: "column" as const,
      position: "sticky" as const, 
      top: 0, 
      height: "100vh", 
      flexShrink: 0 
    }}>
      {/* Logo */}
      <div style={{ 
        padding: "24px 20px", 
        borderBottom: `1px solid ${COLORS.navyHover}` 
      }}>
        <div style={{ 
          color: COLORS.white, 
          fontSize: 20, 
          fontWeight: 700, 
          letterSpacing: -0.5 
        }}>
          ValidaDoc
        </div>
        <div style={{ 
          color: COLORS.gray400, 
          fontSize: 11, 
          marginTop: 3 
        }}>
          Sistema de Auditoria OCR
        </div>
      </div>

      {/* Nav */}
      <nav style={{ 
        flex: 1, 
        padding: "16px 10px", 
        display: "flex", 
        flexDirection: "column" as const, 
        gap: 2 
      }}>
        {nav.map(({ id, Icon, label }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 12px",
              borderRadius: 8,
              border: "none",
              background: current === id ? COLORS.navyHover : "transparent",
              color: current === id ? COLORS.white : COLORS.gray400,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: current === id ? 500 : 400,
              width: "100%",
              textAlign: "left" as const,
              transition: "background 0.15s",
            }}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ 
        padding: "16px 10px", 
        borderTop: `1px solid ${COLORS.navyHover}` 
      }}>
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 10, 
          marginBottom: 10 
        }}>
          <div style={{ 
            width: 34, 
            height: 34, 
            borderRadius: "50%", 
            background: COLORS.navyHover,
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            color: COLORS.white, 
            fontSize: 12, 
            fontWeight: 700 
          }}>
            SA
          </div>
          <div>
            <div style={{ 
              color: COLORS.white, 
              fontSize: 13, 
              fontWeight: 500 
            }}>
              Secretaria Acad.
            </div>
            <div style={{ 
              color: COLORS.gray400, 
              fontSize: 11 
            }}>
              FHO – Araras
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            borderRadius: 8,
            border: "none",
            background: "transparent",
            color: COLORS.gray400,
            cursor: "pointer",
            fontSize: 13,
            width: "100%",
          }}
        >
          <LogOut size={15} /> Sair
        </button>
      </div>
    </div>
  );
};
