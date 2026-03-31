import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box, Typography, TextField, Button, Checkbox,
  FormControlLabel, InputAdornment, IconButton,
  Link, CircularProgress, Alert,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import Logo from "../../../../components/Logo";
import { authService } from "../../../../services/api";
import { useTranslation } from 'react-i18next';
import { SUPERADMINTENANTID } from "../../../../config";
import CustomDialog from "../../../../components/Dialog/CustomDialog";
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { ForgotPasswordModal } from "./ForgotePassword/Forgotpasswordmodal"; // ← new

const LoginForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [tenantIdError, setTenantIdError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [error, setError] = useState("");
  const [sessionMessage, setSessionMessage] = useState("");
  const { t } = useTranslation();
  const [alert, setAlert] = useState({
    open: false,
    type: "error" as "success" | "error",
    message: "",
  });

  const [trialDialogOpen, setTrialDialogOpen] = useState(false);
  const [trialDialogTitle, setTrialDialogTitle] = useState("");
  const [trialDialogMessage, setTrialDialogMessage] = useState("");
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false); // ← new

  const onAlertClose = () => setAlert({ ...alert, open: false });

  useEffect(() => {
    localStorage.clear();
    const reason = searchParams.get('reason');
    if (reason === 'session_expired') {
      setSessionMessage('Your session has expired. Please log in again.');
    } else if (reason === 'unauthorized') {
      setSessionMessage('You are not authorized. Please log in again.');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSessionMessage("");
    setIsLoading(true);

    let hasError = false;
    if (!tenantId) { setTenantIdError("Tenant ID is required"); hasError = true; }
    if (!email) { setEmailError("Email is required"); hasError = true; }
    if (!password) { setPasswordError("Password is required"); hasError = true; }
    if (hasError) { setIsLoading(false); return; }

    try {
      const data = await authService.login(tenantId, email, password);
      localStorage.setItem("maxApprovalLevels", data.max_approval_levels);

      // ✅ If trial tenant is deleted → trial completed
      if (data.subscription_mode === "T" && data.is_deleted === "Y") {
        setIsLoading(false);

        setTrialDialogTitle("Trial Access Stopped");
        setTrialDialogMessage(
          "Your trial has been stopped by Expendesk administrator."
        );

        setTrialDialogOpen(true);
        localStorage.clear();
        return;
      }

      if (data.error) { setError(data.error); return; }

      // ✅ Trial users
      // ✅ Trial users
      if (data.subscription_mode === "T" && data.is_deleted === "N") {

        // 🟡 Trial not started
        // if (!data.trial_start_date) {
        //   setIsLoading(false);

        //   setTrialDialogTitle("Trial Not Started");
        //   setTrialDialogMessage(
        //     "Your trial access has not been activated yet. Please contact the administrator to start your trial."
        //   );

        //   setTrialDialogOpen(true);
        //   localStorage.clear();
        //   return;
        // }

        const trialStartDate = new Date(data.trial_start_date);
        const trialDays = Number(data.trial_days);
        const expiryDate = new Date(trialStartDate);
        expiryDate.setDate(expiryDate.getDate() + trialDays);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        expiryDate.setHours(0, 0, 0, 0);
        if (data.trial_start_date !== null && today > expiryDate) {
          setIsLoading(false);
          setTrialDialogTitle("Trial Access Expired");
          setTrialDialogMessage(
            "Your free trial period has ended. Please contact your administrator to continue using the platform."
          );
          setTrialDialogOpen(true);
          localStorage.clear();
          return;
        }
      }

      setTimeout(() => {
        if (authService.isAuthenticated()) {
          if (tenantId?.toUpperCase() === SUPERADMINTENANTID.ADMIN) {
            navigate("/pending-registrations");
          } else {
            navigate("/dashboard");
          }
        } else {
          setError("Authentication failed. Please try again.");
        }
      }, 100);

    } catch (error: any) {
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("An error occurred during login");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{
      flex: { xs: "1", md: "0.55" },
      padding: { xs: "2rem 1.5rem", md: "3rem 4rem" },
      display: "flex",
      flexDirection: "column",
      minWidth: { md: "400px" },
    }}>
      <Box sx={{ marginBottom: "2rem" }}>
        <Logo />
      </Box>

      <Box component="form" onSubmit={handleSubmit} sx={{ width: "100%" }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: "#9575cd", textAlign: "center", marginBottom: "0.5rem" }}>
          {t("LoginForm.welcome")}
        </Typography>

        <Typography variant="body1" sx={{ color: "#666", textAlign: "center", marginBottom: "1.5rem" }}>
          {t("LoginForm.subText")}
        </Typography>

        <Typography variant="body2" sx={{ fontWeight: 500, marginBottom: "1rem", textAlign: "center" }}>
          {t("LoginForm.signInWith")}
        </Typography>

        {sessionMessage && (
          <Alert severity="warning" sx={{ marginBottom: "1rem", borderRadius: "8px" }}>
            {sessionMessage}
          </Alert>
        )}

        <TextField
          fullWidth
          label={t("LoginForm.tenantId")}
          variant="outlined"
          margin="normal"
          value={tenantId}
          onChange={(e) => { setTenantId(e.target.value.toUpperCase()); setTenantIdError(""); }}
          error={Boolean(tenantIdError)}
          helperText={tenantIdError}
          sx={{ marginBottom: "1rem", "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
        />

        <TextField
          fullWidth
          label={t("LoginForm.email")}
          variant="outlined"
          margin="normal"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
          error={Boolean(emailError)}
          helperText={emailError}
          sx={{ marginBottom: "1rem", "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
        />

        <TextField
          fullWidth
          label={t("LoginForm.password")}
          type={showPassword ? "text" : "password"}
          variant="outlined"
          margin="normal"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setPasswordError(""); }}
          error={Boolean(passwordError)}
          helperText={passwordError}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ marginBottom: "0.5rem", "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
        />

        {/* ── Remember Me  ·  Forgot Password  |  Change Password ── */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
            marginTop: "0.25rem",
            marginBottom: "1.5rem",
          }}
        >
          {/* Left: Remember me checkbox */}
          <FormControlLabel
            control={
              <Checkbox
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                sx={{ color: "#9575cd", "&.Mui-checked": { color: "#9575cd" }, pl: 0 }}
              />
            }
            label={<Typography variant="body2">{t("LoginForm.rememberMe")}</Typography>}
            sx={{ m: 0 }}
          />

          {/* Right: Forgot Password | Change Password */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {/* ← now opens modal instead of href="#" */}
            <Link
              component="button"
              type="button"
              variant="body2"
              onClick={() => setForgotPasswordOpen(true)}
              sx={{ color: "#9575cd", cursor: "pointer", background: "none", border: "none", p: 0, whiteSpace: "nowrap" }}
            >
              {t("LoginForm.forgotPassword")}
            </Link>

            <Typography variant="body2" sx={{ color: "#bbb", lineHeight: 1, userSelect: "none" }}>
              |
            </Typography>

            <Link
              component="button"
              type="button"
              variant="body2"
              onClick={() => setChangePasswordOpen(true)}
              sx={{ color: "#9575cd", cursor: "pointer", background: "none", border: "none", p: 0, whiteSpace: "nowrap" }}
            >
              Change Password
            </Link>
          </Box>
        </Box>

        {error && (
          <Typography variant="body2" sx={{ color: "error.main", textAlign: "center", marginBottom: "1rem" }}>
            {error}
          </Typography>
        )}

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={isLoading}
          sx={{
            height: "48px",
            borderRadius: "8px",
            backgroundColor: "#9575cd",
            "&:hover": { backgroundColor: "#7e57c2" },
          }}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : t("LoginForm.signIn")}
        </Button>

        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Link
            component="button"
            variant="body2"
            onClick={() => navigate("/")}
            sx={{ color: "#9575cd", cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          >
            {t("LoginForm.backToLanding")}
          </Link>
        </Box>
      </Box>

      {/* Trial Dialog */}
      <CustomDialog
        open={trialDialogOpen}
        onClose={() => setTrialDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        title={<AccessTimeFilledIcon sx={{ color: "#d32f2f", fontSize: 32 }} />}
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              {trialDialogTitle}
            </Typography>
            <Typography sx={{ color: "#555", mt: 1 }}>
              {trialDialogMessage}
            </Typography>
          </>
        }
        actions={
          <Button variant="contained" onClick={() => setTrialDialogOpen(false)} color="primary">
            CLOSE
          </Button>
        }
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        open={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        open={forgotPasswordOpen}
        onClose={() => setForgotPasswordOpen(false)}
      />
    </Box>
  );
};

export default LoginForm;