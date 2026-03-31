import { useRef } from "react";
import { Box, Typography } from "@mui/material";
import { OTP_LENGTH } from "./utils/Helpers";

interface OtpInputProps {
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

export const OtpInput = ({ value, onChange, error }: OtpInputProps) => {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.split("").concat(Array(OTP_LENGTH).fill("")).slice(0, OTP_LENGTH);

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      const next = digits.map((d, j) => (j === i ? "" : d)).join("").slice(0, OTP_LENGTH);
      onChange(next);
      if (i > 0) refs.current[i - 1]?.focus();
    }
  };

  const handleChange = (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const char = e.target.value.replace(/\D/g, "").slice(-1);
    const next = digits.map((d, j) => (j === i ? char : d)).join("").slice(0, OTP_LENGTH);
    onChange(next);
    if (char && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    onChange(pasted.padEnd(OTP_LENGTH, "").slice(0, OTP_LENGTH));
    refs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
    e.preventDefault();
  };

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mb: 0.5 }}>
        {digits.map((d, i) => (
          <Box
            key={i}
            component="input"
            ref={(el: HTMLInputElement | null) => { refs.current[i] = el; }}
            value={d}
            maxLength={1}
            inputMode="numeric"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange(i, e)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => handleKey(i, e)}
            onPaste={handlePaste}
            sx={{
              width: 42, height: 50,
              textAlign: "center",
              fontSize: "1.3rem",
              fontWeight: 700,
              border: error ? "2px solid #ef5350" : d ? "2px solid #9575cd" : "2px solid #e0e0e0",
              borderRadius: "10px",
              outline: "none",
              background: d ? "rgba(149,117,205,0.07)" : "#fafafa",
              color: "#333",
              transition: "border .2s, background .2s",
              cursor: "text",
              fontFamily: "monospace",
              "&:focus": {
                border: "2px solid #9575cd",
                boxShadow: "0 0 0 3px rgba(149,117,205,0.15)",
              },
            }}
          />
        ))}
      </Box>
      {error && (
        <Typography variant="caption" color="error" sx={{ display: "block", textAlign: "center", mt: 0.5 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};