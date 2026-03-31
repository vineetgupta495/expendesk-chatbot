import { Box, Typography } from "@mui/material";
import { CheckCircle } from "@mui/icons-material";

export type Step = "email" | "otp" | "reset" | "done";
 
export interface ForgotPasswordErrors {
  tenantId?: string;
  email?: string;
  otp?: string;
  newPassword?: string;
  confirmPassword?: string;
}
 

const steps: { key: Step; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "otp", label: "Verify" },
  { key: "reset", label: "Reset" },
];

interface StepIndicatorProps {
  current: Step;
}

export const StepIndicator = ({ current }: StepIndicatorProps) => {
  const idx = steps.findIndex((s) => s.key === current);
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, mb: 2.5 }}>
      {steps.map((s, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <Box key={s.key} sx={{ display: "flex", alignItems: "center" }}>
            <Box sx={{
              width: 28, height: 28, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.72rem", fontWeight: 700,
              background: done || active ? "#9575cd" : "#e0e0e0",
              color: done || active ? "#fff" : "#999",
              border: active ? "2.5px solid #7e57c2" : "2.5px solid transparent",
              boxShadow: active ? "0 0 0 3px rgba(149,117,205,0.18)" : "none",
              transition: "all .3s",
            }}>
              {done ? <CheckCircle sx={{ fontSize: 14 }} /> : i + 1}
            </Box>

            <Typography variant="caption" sx={{
              ml: 0.5, mr: 0.5,
              color: active ? "#9575cd" : done ? "#9575cd" : "#aaa",
              fontWeight: active ? 700 : 500,
              fontSize: "0.7rem",
            }}>
              {s.label}
            </Typography>

            {i < steps.length - 1 && (
              <Box sx={{
                width: 28, height: 2, mx: 0.3,
                background: i < idx ? "#9575cd" : "#e0e0e0",
                borderRadius: 1, transition: "background .3s",
              }} />
            )}
          </Box>
        );
      })}
    </Box>
  );
};