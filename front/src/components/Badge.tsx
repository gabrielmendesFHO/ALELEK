import { COLORS } from "../constants/colors";

interface BadgeProps {
  status: "approved" | "rejected" | "review" | "processing";
}

export const Badge = ({ status }: BadgeProps) => {
  const map = {
    approved:   { bg: COLORS.greenLight, color: COLORS.greenDark, dot: COLORS.green,  text: "Apto" },
    rejected:   { bg: COLORS.redLight,   color: COLORS.redDark,   dot: COLORS.red,    text: "Reprovado" },
    review:     { bg: COLORS.amberLight, color: COLORS.amberDark, dot: COLORS.amber,  text: "Revisão Manual" },
    processing: { bg: COLORS.blueLight,  color: COLORS.blue,      dot: COLORS.blue,   text: "Em Análise" },
  };
  const cfg = map[status] ?? map.processing;
  
  return (
    <span style={{ 
      display: "inline-flex", 
      alignItems: "center", 
      gap: 6, 
      padding: "3px 10px",
      borderRadius: 99, 
      fontSize: 12, 
      fontWeight: 500, 
      background: cfg.bg, 
      color: cfg.color 
    }}>
      <span style={{ 
        width: 7, 
        height: 7, 
        borderRadius: "50%", 
        background: cfg.dot, 
        flexShrink: 0 
      }} />
      {cfg.text}
    </span>
  );
};
