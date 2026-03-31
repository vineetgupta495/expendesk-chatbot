import { useState, useMemo } from "react";
import {
  Box, Typography, TextField, Button,
  InputAdornment, IconButton, CircularProgress, Divider, LinearProgress,
} from "@mui/material";
import {
  Visibility, VisibilityOff, LockReset,
  CheckCircle, Cancel, Circle,
} from "@mui/icons-material";
import CustomDialog from "../../../../components/Dialog/CustomDialog";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { authService } from "../../../../services/api";

// ─── Password Strength Logic ──────────────────────────────────────────────────
const getPasswordStrength = (password: string) => {
  if (!password) return { score: 0, label: "", color: "transparent" };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: "Too weak", color: "#ef5350" };
  if (score === 2) return { score, label: "Weak", color: "#ffa726" };
  if (score === 3) return { score, label: "Fair", color: "#ffee58" };
  if (score === 4) return { score, label: "Strong", color: "#66bb6a" };
  return { score, label: "Very strong", color: "#26a69a" };
};

// ─── Rule Row ─────────────────────────────────────────────────────────────────
const RuleRow = ({ met, label }: { met: boolean; label: string }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, mb: 0.3 }}>
    {met
      ? <CheckCircle sx={{ fontSize: 13, color: "#66bb6a" }} />
      : <Circle sx={{ fontSize: 13, color: "#bbb" }} />}
    <Typography variant="caption" sx={{ color: met ? "#66bb6a" : "#999", transition: "color .2s" }}>
      {label}
    </Typography>
  </Box>
);

// ─── Password Strength Widget ─────────────────────────────────────────────────
const PasswordStrengthHint = ({ password }: { password: string }) => {
  const { score, label, color } = useMemo(() => getPasswordStrength(password), [password]);
  if (!password) return null;

  return (
    <Box sx={{
      mt: -0.5, mb: 1.2, px: 1.5, py: 1,
      borderRadius: "8px",
      background: "rgba(149,117,205,0.06)",
      border: "1px solid rgba(149,117,205,0.12)",
      animation: "fadeSlideIn 0.2s ease",
      "@keyframes fadeSlideIn": {
        from: { opacity: 0, transform: "translateY(-4px)" },
        to: { opacity: 1, transform: "translateY(0)" },
      },
    }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
        <LinearProgress
          variant="determinate"
          value={(score / 5) * 100}
          sx={{
            flex: 1, height: 5, borderRadius: 4,
            backgroundColor: "#e0e0e0",
            "& .MuiLinearProgress-bar": {
              backgroundColor: color,
              borderRadius: 4,
              transition: "transform .4s ease, background-color .3s ease",
            },
          }}
        />
        <Typography variant="caption" sx={{ color, fontWeight: 600, minWidth: 68, fontSize: "0.7rem" }}>
          {label}
        </Typography>
      </Box>

      <RuleRow met={password.length >= 8} label="At least 8 characters" />
      <RuleRow met={/[A-Z]/.test(password)} label="One uppercase letter" />
      <RuleRow met={/[0-9]/.test(password)} label="One number" />
      <RuleRow met={/[^A-Za-z0-9]/.test(password)} label="One special character" />
    </Box>
  );
};

// ─── Match Hint ───────────────────────────────────────────────────────────────
const MatchHint = ({ newPassword, confirmPassword }: { newPassword: string; confirmPassword: string }) => {
  if (!confirmPassword) return null;
  const match = newPassword === confirmPassword;
  return (
    <Box sx={{
      display: "flex", alignItems: "center", gap: 0.6,
      mt: -0.5, mb: 1.2, px: 1.5,
      animation: "fadeSlideIn 0.2s ease",
      "@keyframes fadeSlideIn": {
        from: { opacity: 0, transform: "translateY(-4px)" },
        to: { opacity: 1, transform: "translateY(0)" },
      },
    }}>
      {match
        ? <CheckCircle sx={{ fontSize: 14, color: "#66bb6a" }} />
        : <Cancel sx={{ fontSize: 14, color: "#ef5350" }} />}
      <Typography variant="caption" sx={{ color: match ? "#66bb6a" : "#ef5350", fontWeight: 500 }}>
        {match ? "Passwords match ✓" : "Passwords don't match yet"}
      </Typography>
    </Box>
  );
};

// ─── Alert State Type ─────────────────────────────────────────────────────────
type AlertState = {
  open: boolean;
  type: "success" | "error";
  message: string;
};

// ─── Inner Form Content ───────────────────────────────────────────────────────
interface ChangePasswordContentProps {
  errors: Record<string, string>;
  alert: AlertState;
  onAlertClose: () => void;
  cpTenantId: string; setCpTenantId: (v: string) => void;
  cpUsername: string; setCpUsername: (v: string) => void;
  cpOldPassword: string; setCpOldPassword: (v: string) => void;
  cpNewPassword: string; setCpNewPassword: (v: string) => void;
  cpConfirmPassword: string; setCpConfirmPassword: (v: string) => void;
  showOld: boolean; setShowOld: (v: boolean) => void;
  showNew: boolean; setShowNew: (v: boolean) => void;
  showConfirm: boolean; setShowConfirm: (v: boolean) => void;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

const ChangePasswordContent = ({
  errors, alert, onAlertClose,
  cpTenantId, setCpTenantId,
  cpUsername, setCpUsername,
  cpOldPassword, setCpOldPassword,
  cpNewPassword, setCpNewPassword,
  cpConfirmPassword, setCpConfirmPassword,
  showOld, setShowOld,
  showNew, setShowNew,
  showConfirm, setShowConfirm,
  setErrors,
}: ChangePasswordContentProps) => {
  const fieldSx = {
    marginBottom: "0.75rem",
    "& .MuiOutlinedInput-root": { borderRadius: "8px" },
  };

  return (
    <Box sx={{ pt: 1 }}>
      <Typography variant="body2" sx={{ color: "#888", mb: 2 }}>
        Enter your credentials and set a new password.
      </Typography>

      <Divider sx={{ mb: 2 }} />

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={onAlertClose}
      />

      {/* Tenant ID */}
      <TextField
        fullWidth label="Tenant ID" variant="outlined"
        value={cpTenantId}
        onChange={(e) => { setCpTenantId(e.target.value.toUpperCase()); setErrors((p) => ({ ...p, tenantId: "" })); }}
        error={Boolean(errors.tenantId)} helperText={errors.tenantId}
        sx={fieldSx}
      />

      {/* Username */}
      <TextField
        fullWidth label="Username" variant="outlined"
        value={cpUsername}
        onChange={(e) => { setCpUsername(e.target.value); setErrors((p) => ({ ...p, username: "" })); }}
        error={Boolean(errors.username)} helperText={errors.username}
        sx={fieldSx}
      />

      {/* Old Password */}
      <TextField
        fullWidth label="Old Password" type={showOld ? "text" : "password"} variant="outlined"
        value={cpOldPassword}
        onChange={(e) => { setCpOldPassword(e.target.value); setErrors((p) => ({ ...p, oldPassword: "" })); }}
        error={Boolean(errors.oldPassword)} helperText={errors.oldPassword}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setShowOld(!showOld)} edge="end">
                {showOld ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={fieldSx}
      />

      {/* New Password */}
      <TextField
        fullWidth label="New Password" type={showNew ? "text" : "password"} variant="outlined"
        value={cpNewPassword}
        onChange={(e) => { setCpNewPassword(e.target.value); setErrors((p) => ({ ...p, newPassword: "" })); }}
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

      <PasswordStrengthHint password={cpNewPassword} />

      {/* Confirm Password */}
      <TextField
        fullWidth label="Confirm New Password" type={showConfirm ? "text" : "password"} variant="outlined"
        value={cpConfirmPassword}
        onChange={(e) => { setCpConfirmPassword(e.target.value); setErrors((p) => ({ ...p, confirmPassword: "" })); }}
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
        sx={{ ...fieldSx, marginBottom: "0.5rem" }}
      />

      <MatchHint newPassword={cpNewPassword} confirmPassword={cpConfirmPassword} />
    </Box>
  );
};

// ─── Change Password Modal ────────────────────────────────────────────────────
export const ChangePasswordModal = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const [cpTenantId, setCpTenantId] = useState("");
  const [cpUsername, setCpUsername] = useState("");
  const [cpOldPassword, setCpOldPassword] = useState("");
  const [cpNewPassword, setCpNewPassword] = useState("");
  const [cpConfirmPassword, setCpConfirmPassword] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>({ open: false, type: "success", message: "" });

  const showAlert = (type: AlertState["type"], message: string) =>
    setAlert({ open: true, type, message });

  const handleAlertClose = () =>
    setAlert((prev) => ({ ...prev, open: false }));

  const resetState = () => {
    setCpTenantId(""); setCpUsername(""); setCpOldPassword("");
    setCpNewPassword(""); setCpConfirmPassword("");
    setErrors({});
    setAlert({ open: false, type: "success", message: "" });
    setShowOld(false); setShowNew(false); setShowConfirm(false);
  };

  const handleClose = () => { resetState(); onClose(); };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!cpTenantId.trim()) newErrors.tenantId = "Tenant ID is required";
    if (!cpUsername.trim()) newErrors.username = "Username is required";
    if (!cpOldPassword) newErrors.oldPassword = "Old password is required";
    if (!cpNewPassword) {
      newErrors.newPassword = "New password is required";
    } else if (cpNewPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    }
    if (!cpConfirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password";
    } else if (cpNewPassword !== cpConfirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    return newErrors;
  };

  const handleChangePassword = async () => {
    setAlert((prev) => ({ ...prev, open: false }));
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }

    setIsLoading(true);
    try {
      await authService.changePassword(cpTenantId, cpUsername, cpOldPassword, cpNewPassword);
      showAlert("success", "Password changed successfully! You can now log in.");
      setTimeout(() => handleClose(), 2000);
    } catch (err: any) {
      const backendError = err?.response?.data?.error;
      const backendMessage = err?.response?.data?.message;
      if (backendError === "INVALID_CREDENTIALS") {
        showAlert("error", "Old password is incorrect. Please try again.");
      } else if (backendError === "USER_NOT_FOUND") {
        showAlert("error", "No user found with this username for the given Tenant ID.");
      } else if (backendError === "INVALID_TENANT") {
        showAlert("error", "Invalid Tenant ID. Please check and try again.");
      } else {
        showAlert("error", backendMessage || "Failed to change password. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CustomDialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      showCloseIcon={true}
      titleBarColor="#9575cd"
      title={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <LockReset sx={{ fontSize: 22 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Change Password</Typography>
        </Box>
      }
      content={
        <ChangePasswordContent
          errors={errors} alert={alert} onAlertClose={handleAlertClose}
          cpTenantId={cpTenantId} setCpTenantId={setCpTenantId}
          cpUsername={cpUsername} setCpUsername={setCpUsername}
          cpOldPassword={cpOldPassword} setCpOldPassword={setCpOldPassword}
          cpNewPassword={cpNewPassword} setCpNewPassword={setCpNewPassword}
          cpConfirmPassword={cpConfirmPassword} setCpConfirmPassword={setCpConfirmPassword}
          showOld={showOld} setShowOld={setShowOld}
          showNew={showNew} setShowNew={setShowNew}
          showConfirm={showConfirm} setShowConfirm={setShowConfirm}
          setErrors={setErrors}
        />
      }
      actions={
        <>
          <Button
            onClick={handleClose} variant="outlined"
            sx={{ borderRadius: "8px", borderColor: "#bbb", color: "#666", "&:hover": { borderColor: "#9575cd", color: "#9575cd" } }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleChangePassword} variant="contained" disabled={isLoading}
            sx={{ borderRadius: "8px", backgroundColor: "#9575cd", "&:hover": { backgroundColor: "#7e57c2" }, minWidth: "140px" }}
          >
            {isLoading ? <CircularProgress size={20} color="inherit" /> : "Change Password"}
          </Button>
        </>
      }
    />
  );
};