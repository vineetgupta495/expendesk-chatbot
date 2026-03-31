import { useMemo } from "react";
import {
  Box, Typography, TextField, InputAdornment,
  IconButton, LinearProgress, Link,
} from "@mui/material";
import {
  Visibility, VisibilityOff, MailOutline,
  LockOutlined, VpnKey, CheckCircle, Circle,
} from "@mui/icons-material";
import { OtpInput } from "./Otpinput";
import { RuleRow } from "./utils/Rulerow";
import { maskEmail, getStrength } from "./utils/Helpers";
import { ForgotPasswordErrors } from "./Stepindicator";

const fieldSx = { mb: 1.5, "& .MuiOutlinedInput-root": { borderRadius: "8px" } };

// ─── EmailStep ────────────────────────────────────────────────────────────────
interface EmailStepProps {
  tenantId: string;
  setTenantId: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  errors: ForgotPasswordErrors;
  setErrors: React.Dispatch<React.SetStateAction<ForgotPasswordErrors>>;
}

export const EmailStep = ({
  tenantId, setTenantId, email, setEmail, errors, setErrors,
}: EmailStepProps) => (
  <Box>
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 2.5, gap: 0.5 }}>
      <Box sx={{
        width: 56, height: 56, borderRadius: "50%",
        background: "linear-gradient(135deg, #ce93d8 0%, #9575cd 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 4px 16px rgba(149,117,205,0.28)", mb: 0.5,
      }}>
        <MailOutline sx={{ color: "#fff", fontSize: 26 }} />
      </Box>
      <Typography variant="body2" sx={{ color: "#888", textAlign: "center", maxWidth: 260 }}>
        Enter your Tenant ID and email address and we'll send you a one-time code to reset your password.
      </Typography>
    </Box>

    <TextField
      fullWidth label="Tenant ID" variant="outlined"
      value={tenantId}
      onChange={(e) => { setTenantId(e.target.value.toUpperCase()); setErrors((p) => ({ ...p, tenantId: "" })); }}
      error={Boolean(errors.tenantId)} helperText={errors.tenantId}
      sx={fieldSx}
    />

    <TextField
      fullWidth label="Email Address" variant="outlined" type="email"
      value={email}
      onChange={(e) => { setEmail(e.target.value); setErrors((p:any) => ({ ...p, email: "" })); }}
      error={Boolean(errors.email)} helperText={errors.email}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <MailOutline sx={{ fontSize: 18, color: "#bbb" }} />
          </InputAdornment>
        ),
      }}
      sx={{ ...fieldSx, mb: 0 }}
    />
  </Box>
);

// ─── OtpStep ──────────────────────────────────────────────────────────────────
interface OtpStepProps {
  email: string;
  otp: string;
  setOtp: (v: string) => void;
  errors: ForgotPasswordErrors;
  onResend: () => void;
  countdown: { left: number; expired: boolean };
}

export const OtpStep = ({ email, otp, setOtp, errors, onResend, countdown }: OtpStepProps) => (
  <Box>
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 2.5, gap: 0.5 }}>
      <Box sx={{
        width: 56, height: 56, borderRadius: "50%",
        background: "linear-gradient(135deg, #80cbc4 0%, #26a69a 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 4px 16px rgba(38,166,154,0.25)", mb: 0.5,
      }}>
        <VpnKey sx={{ color: "#fff", fontSize: 26 }} />
      </Box>
      <Typography variant="body2" sx={{ color: "#555", textAlign: "center", fontWeight: 500 }}>
        We sent a 6-digit code to
      </Typography>
      <Typography variant="body2" sx={{
        color: "#9575cd", fontWeight: 700, letterSpacing: 0.5,
        background: "rgba(149,117,205,0.08)", px: 1.5, py: 0.3, borderRadius: "6px",
      }}>
        {maskEmail(email)}
      </Typography>
      <Typography variant="caption" sx={{ color: "#aaa", mt: 0.5 }}>
        Check your inbox (and spam folder).
      </Typography>
    </Box>

    <OtpInput value={otp} onChange={setOtp} error={errors.otp} />

    <Box sx={{ textAlign: "center", mt: 1.5 }}>
      {countdown.expired ? (
        <Link
          component="button" type="button" variant="caption"
          onClick={onResend}
          sx={{ color: "#9575cd", fontWeight: 600, cursor: "pointer" }}
        >
          Resend code
        </Link>
      ) : (
        <Typography variant="caption" sx={{ color: "#aaa" }}>
          Resend code in{" "}
          <Box component="span" sx={{ color: "#9575cd", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
            {String(Math.floor(countdown.left / 60)).padStart(2, "0")}:{String(countdown.left % 60).padStart(2, "0")}
          </Box>
        </Typography>
      )}
    </Box>
  </Box>
);

// ─── ResetStep ────────────────────────────────────────────────────────────────
interface ResetStepProps {
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showNew: boolean;
  setShowNew: (v: boolean) => void;
  showConfirm: boolean;
  setShowConfirm: (v: boolean) => void;
  errors: ForgotPasswordErrors;
  setErrors: React.Dispatch<React.SetStateAction<ForgotPasswordErrors>>;
}

export const ResetStep = ({
  newPassword, setNewPassword, confirmPassword, setConfirmPassword,
  showNew, setShowNew, showConfirm, setShowConfirm, errors, setErrors,
}: ResetStepProps) => {
  const { score, label, color } = useMemo(() => getStrength(newPassword), [newPassword]);
  const match = confirmPassword && newPassword === confirmPassword;

  return (
    <Box>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 2.5, gap: 0.5 }}>
        <Box sx={{
          width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #f48fb1 0%, #e91e63 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 16px rgba(233,30,99,0.2)", mb: 0.5,
        }}>
          <LockOutlined sx={{ color: "#fff", fontSize: 26 }} />
        </Box>
        <Typography variant="body2" sx={{ color: "#888", textAlign: "center", maxWidth: 260 }}>
          Choose a strong new password for your account.
        </Typography>
      </Box>

      <TextField
        fullWidth label="New Password" type={showNew ? "text" : "password"} variant="outlined"
        value={newPassword}
        onChange={(e) => { setNewPassword(e.target.value); setErrors((p) => ({ ...p, newPassword: "" })); }}
        error={Boolean(errors.newPassword)} helperText={errors.newPassword}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setShowNew(!showNew)} edge="end">
                {showNew ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={fieldSx}
      />

      {newPassword && (
        <Box sx={{
          mt: -0.75, mb: 1.5, px: 1.5, py: 1, borderRadius: "8px",
          background: "rgba(149,117,205,0.06)", border: "1px solid rgba(149,117,205,0.12)",
          animation: "fadeIn .2s ease",
          "@keyframes fadeIn": { from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
            <LinearProgress
              variant="determinate" value={(score / 5) * 100}
              sx={{
                flex: 1, height: 5, borderRadius: 4, backgroundColor: "#e0e0e0",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: color, borderRadius: 4,
                  transition: "transform .4s ease, background-color .3s",
                },
              }}
            />
            <Typography variant="caption" sx={{ color, fontWeight: 700, minWidth: 72, fontSize: "0.7rem" }}>
              {label}
            </Typography>
          </Box>
          <RuleRow met={newPassword.length >= 8} label="At least 8 characters" />
          <RuleRow met={/[A-Z]/.test(newPassword)} label="One uppercase letter" />
          <RuleRow met={/[0-9]/.test(newPassword)} label="One number" />
          <RuleRow met={/[^A-Za-z0-9]/.test(newPassword)} label="One special character" />
        </Box>
      )}

      <TextField
        fullWidth label="Confirm New Password" type={showConfirm ? "text" : "password"} variant="outlined"
        value={confirmPassword}
        onChange={(e) => { setConfirmPassword(e.target.value); setErrors((p) => ({ ...p, confirmPassword: "" })); }}
        error={Boolean(errors.confirmPassword)} helperText={errors.confirmPassword}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setShowConfirm(!showConfirm)} edge="end">
                {showConfirm ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ ...fieldSx, mb: 0.5 }}
      />

      {confirmPassword && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, px: 0.5, animation: "fadeIn .2s ease" }}>
          {match
            ? <CheckCircle sx={{ fontSize: 14, color: "#66bb6a" }} />
            : <Circle sx={{ fontSize: 14, color: "#ef5350" }} />}
          <Typography variant="caption" sx={{ color: match ? "#66bb6a" : "#ef5350", fontWeight: 500 }}>
            {match ? "Passwords match ✓" : "Passwords don't match yet"}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ─── DoneStep ─────────────────────────────────────────────────────────────────
export const DoneStep = () => (
  <Box sx={{ textAlign: "center", py: 2 }}>
    <Box sx={{
      width: 64, height: 64, borderRadius: "50%", mx: "auto", mb: 2,
      background: "linear-gradient(135deg, #a5d6a7 0%, #43a047 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 4px 20px rgba(67,160,71,0.28)",
      animation: "popIn .4s cubic-bezier(.34,1.56,.64,1)",
      "@keyframes popIn": { from: { transform: "scale(0)" }, to: { transform: "scale(1)" } },
    }}>
      <CheckCircle sx={{ color: "#fff", fontSize: 36 }} />
    </Box>
    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#333", mb: 0.5 }}>
      Password Reset!
    </Typography>
    <Typography variant="body2" sx={{ color: "#888" }}>
      Your password has been updated successfully. You can now log in with your new password.
    </Typography>
  </Box>
);