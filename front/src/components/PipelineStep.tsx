import { COLORS } from "../constants/colors";

interface PipelineStepProps {
  label: string;
  state: "done" | "active" | "pending";
  number: number;
}

export const PipelineStep = ({ label, state, number }: PipelineStepProps) => {
  const cfg = {
    done:    { bg: COLORS.teal,  color: COLORS.white,  border: COLORS.teal  },
    active:  { bg: COLORS.white, color: COLORS.blue,   border: COLORS.blue  },
    pending: { bg: COLORS.white, color: COLORS.gray400, border: COLORS.gray300 },
  }[state];

  return (
    <div style={{ 
      display: "flex", 
      flexDirection: "column" as const, 
      alignItems: "center", 
      gap: 8 
    }}>
      <div style={{ 
        width: 40, 
        height: 40, 
        borderRadius: "50%",
        border: `2px solid ${cfg.border}`, 
        background: cfg.bg, 
        color: cfg.color,
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        fontSize: 14, 
        fontWeight: 600, 
        transition: "all 0.35s ease" 
      }}>
        {state === "done" ? "✓" : number}
      </div>
      <span style={{ 
        fontSize: 11, 
        color: state === "pending" ? COLORS.gray400 : COLORS.gray700,
        textAlign: "center" as const, 
        maxWidth: 72, 
        lineHeight: 1.3 
      }}>
        {label}
      </span>
    </div>
  );
};
