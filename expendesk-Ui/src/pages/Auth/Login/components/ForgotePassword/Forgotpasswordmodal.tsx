import { useState } from "react";
import {
  Box, Typography, Button, Alert,
  CircularProgress, Divider,
} from "@mui/material";
import { LockOutlined, ArrowBack } from "@mui/icons-material";
import CustomDialog from "../../../../../components/Dialog/CustomDialog";
import { authService } from "../../../../../services/api";
import { Step, ForgotPasswordErrors } from "./Stepindicator";
import { OTP_LENGTH } from "./utils/Helpers";
import { useCountdown } from "./utils/Usecountdown";
import { StepIndicator } from "./Stepindicator";
import { EmailStep, OtpStep, ResetStep, DoneStep } from "./Steps";

const titleMap: Record<Step, string> = {
  email: "Forgot Password",
  otp: "Enter Verification Code",
  reset: "Set New Password",
  done: "All Done!",
};

interface ForgotPasswordModalProps {
  open: boolean;
  onClose: () => void;
}

export const ForgotPasswordModal = ({ open, onClose }: ForgotPasswordModalProps) => {
  const [step, setStep] = useState<Step>("email");

  const [tenantId, setTenantId] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const countdown = useCountdown(120);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<ForgotPasswordErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const resetAll = () => {
    setStep("email");
    setTenantId(""); setEmail(""); setOtp("");
    setNewPassword(""); setConfirmPassword("");
    setErrors({}); setErrorMsg("");
    setShowNew(false); setShowConfirm(false);
  };

  const handleClose = () => { resetAll(); onClose(); };

  const handleSendOtp = async () => {
    setErrorMsg("");
    const errs: ForgotPasswordErrors = {};
    if (!tenantId.trim()) errs.tenantId = "Tenant ID is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email address";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setIsLoading(true);
    try {
      await authService.forgotPassword(tenantId, email);
      countdown.restart();
      setStep("otp");
    } catch (err: any) {
      const code = err?.response?.data?.error;
      if (code === "USER_NOT_FOUND") setErrorMsg("No account found with this email for the given Tenant ID.");
      else if (code === "INVALID_TENANT") setErrorMsg("Invalid Tenant ID. Please check and try again.");
      else if (code === "PASSWORD_ALREADY_USED") setErrorMsg("You cannot reuse your last 2 passwords. Please choose a different one.");
      else setErrorMsg(err?.response?.data?.message || "Failed to send code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMsg("");
    if (otp.replace(/\D/g, "").length < OTP_LENGTH) {
      setErrors({ otp: `Enter the ${OTP_LENGTH}-digit code` });
      return;
    }
    setIsLoading(true);
    try {
      await authService.verifyOtp(tenantId, email, otp);
      setStep("reset");
    } catch (err: any) {
      const code = err?.response?.data?.error;
      if (code === "INVALID_OTP") setErrors({ otp: "Incorrect code. Please try again." });
      else if (code === "OTP_EXPIRED") setErrors({ otp: "Code has expired. Please request a new one." });
      else setErrorMsg(err?.response?.data?.message || "Verification failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 3: Reset Password ──────────────────────────────────────────────────
  const handleResetPassword = async () => {
    setErrorMsg("");
    const errs: ForgotPasswordErrors = {};
    if (!newPassword) errs.newPassword = "New password is required";
    else if (newPassword.length < 8) errs.newPassword = "Password must be at least 8 characters";
    if (!confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (newPassword !== confirmPassword) errs.confirmPassword = "Passwords do not match";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setIsLoading(true);
    try {
      await authService.resetPassword(tenantId, email, otp, newPassword);
      setStep("done");
      setTimeout(() => handleClose(), 2800);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || "Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Resend OTP ──────────────────────────────────────────────────────────────
  const handleResend = async () => {
    setErrorMsg(""); setOtp(""); setErrors({});
    try {
      await authService.forgotPassword(tenantId, email);
      countdown.restart();
    } catch {
      setErrorMsg("Failed to resend code. Please try again.");
    }
  };

  const primaryAction = {
    email: { label: "Send Reset Code", fn: handleSendOtp },
    otp:   { label: "Verify Code",     fn: handleVerifyOtp },
    reset: { label: "Reset Password",  fn: handleResetPassword },
    done:  { label: "Close",           fn: handleClose },
  }[step];

  return (
    <CustomDialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      showCloseIcon
      titleBarColor="#9575cd"
      title={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <LockOutlined sx={{ fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {titleMap[step]}
          </Typography>
        </Box>
      }
      content={
        <Box sx={{ pt: 1 }}>
          {step !== "done" && <StepIndicator current={step} />}

          <Divider sx={{ mb: 2 }} />

          {errorMsg && (
            <Alert severity="error" sx={{ mb: 1.5, borderRadius: "8px" }}>
              {errorMsg}
            </Alert>
          )}

          {step === "email" && (
            <EmailStep
              tenantId={tenantId} setTenantId={setTenantId}
              email={email} setEmail={setEmail}
              errors={errors} setErrors={setErrors}
            />
          )}
          {step === "otp" && (
            <OtpStep
              email={email} otp={otp}
              setOtp={(v: string) => { setOtp(v); setErrors({}); }}
              errors={errors} onResend={handleResend} countdown={countdown}
            />
          )}
          {step === "reset" && (
            <ResetStep
              newPassword={newPassword} setNewPassword={setNewPassword}
              confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword}
              showNew={showNew} setShowNew={setShowNew}
              showConfirm={showConfirm} setShowConfirm={setShowConfirm}
              errors={errors} setErrors={setErrors}
            />
          )}
          {step === "done" && <DoneStep />}
        </Box>
      }
      actions={
        <Box sx={{ display: "flex", gap: 1, width: "100%", justifyContent: "flex-end" }}>
          {(step === "otp" || step === "reset") && (
            <Button
              onClick={() => { setErrorMsg(""); setErrors({}); setStep(step === "otp" ? "email" : "otp"); }}
              variant="outlined" startIcon={<ArrowBack />}
              sx={{
                borderRadius: "8px", borderColor: "#ddd", color: "#888", mr: "auto",
                "&:hover": { borderColor: "#9575cd", color: "#9575cd" },
              }}
            >
              Back
            </Button>
          )}

          {step !== "done" && (
            <Button
              onClick={handleClose} variant="outlined"
              sx={{
                borderRadius: "8px", borderColor: "#bbb", color: "#666",
                "&:hover": { borderColor: "#9575cd", color: "#9575cd" },
              }}
            >
              Cancel
            </Button>
          )}

          <Button
            onClick={primaryAction.fn} variant="contained" disabled={isLoading}
            sx={{
              borderRadius: "8px", backgroundColor: "#9575cd",
              "&:hover": { backgroundColor: "#7e57c2" },
              minWidth: step === "done" ? "100px" : "148px",
            }}
          >
            {isLoading ? <CircularProgress size={20} color="inherit" /> : primaryAction.label}
          </Button>
        </Box>
      }
    />
  );
};