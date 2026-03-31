import {
  AppBar,
  Box,
  IconButton,
  Toolbar,
  Typography,
  Menu,
  MenuItem,
  useTheme,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import {
  Settings as SettingsIcon
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { headerStyles } from "../../styles/Header.styles";
import { authService } from "../../../services/api";
import LanguageSelector from "../../../languageSelector/LanguageSelector";
import RoleDropdown from "./RoleChange";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SentBack from "./HeaderSenback";
import ApproverSentBack from "./HeaderSendBackApprover";
import Headernotification from "./HeaderNotification";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import Chip from "@mui/material/Chip";
import LogoutIcon from "@mui/icons-material/Logout";
import { useVoucherCount } from "../../hooks/useVoucherCount";

const Header = () => {
  const theme = useTheme();
  const [selectedRole, setSelectedRole] = useState<number>(
    Number(localStorage.getItem("selectedRole") || 0)
  );
  const styles = headerStyles(theme, selectedRole);
  const navigate = useNavigate();
  const subscriptionMode = localStorage.getItem("subscriptionMode");
  const isTrial = subscriptionMode === "T";
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutPhase, setLogoutPhase] = useState<"idle" | "loading" | "done">("idle");

  const employee_name = authService.getEmployeeName();
  const company_name = authService.getCompanyName();
  const role_get_from_auth = authService.getListOfRole();

  const trialStartDate = localStorage.getItem("trialStartDate");
  const trialDays = Number(localStorage.getItem("trialDays") || 0);
  const maxWithBill = Number(localStorage.getItem("maxWithBill") || 0);
  const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);

  const isTrialDateNull = trialStartDate === "null";

  console.log("isTrialDateNull", isTrialDateNull)

  // const [withBillCount, setWithBillCount] = useState<number>(
  //   Number(localStorage.getItem("trialWithBillVoucherCount") || 0)
  // );
  // const [withoutBillCount, setWithoutBillCount] = useState<number>(
  //   Number(localStorage.getItem("trialWithoutBillVoucherCount") || 0)
  // );

  let progress = 0;
  let remainingDays = 0
  if (trialStartDate && trialDays) {
    const start = new Date(trialStartDate);
    const today = new Date();
    const usedDays = Math.floor(
      (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    remainingDays = Math.max(trialDays - usedDays, 0);
    progress = Math.min((usedDays / trialDays) * 100, 100);
  }


  const { data: voucherCount } = useVoucherCount();
  // computed values — no localStorage, no manual tracking
  const withBillLeft = (maxWithBill) - (voucherCount?.withBillCount ?? 0);
  const withoutBillLeft = (maxWithoutBill) - (voucherCount?.withoutBillCount ?? 0);

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleClose();
    setIsLoggingOut(true);
    setLogoutPhase("loading");

    try {
      await authService.logout();
      // authService.logout() already redirects, but in case it doesn't:
      setLogoutPhase("done");
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutPhase("done");
    } finally {
      // authService.logout handles clearSession + redirect internally,
      // but we keep the overlay up until the page unloads
      setTimeout(() => {
        setIsLoggingOut(false);
        setLogoutPhase("idle");
        navigate("/auth/login");
      }, 1500);
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const role = Number(localStorage.getItem("selectedRole") || 0);
      setSelectedRole(role);
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // useEffect(() => {
  //   const updateVoucherCounts = () => {
  //     setWithBillCount(Number(localStorage.getItem("trialWithBillVoucherCount") || 0));
  //     setWithoutBillCount(Number(localStorage.getItem("trialWithoutBillVoucherCount") || 0));
  //   };
  //   updateVoucherCounts();
  //   window.addEventListener("voucherCountUpdated", updateVoucherCounts);
  //   return () => window.removeEventListener("voucherCountUpdated", updateVoucherCounts);
  // }, []);

  const ROLE = { APPROVER: 3, USER: 1 };
  const isAdmin = role_get_from_auth?.includes("ROLE_ADMIN");

  return (
    <>
      {/* ── Logout overlay ── */}
      <Backdrop
        open={isLoggingOut}
        sx={{
          zIndex: 9999,
          flexDirection: "column",
          gap: 3,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(6px)",
          transition: "opacity 0.3s ease",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            animation: "fadeSlideUp 0.4s ease forwards",
            "@keyframes fadeSlideUp": {
              from: { opacity: 0, transform: "translateY(20px)" },
              to: { opacity: 1, transform: "translateY(0)" },
            },
          }}
        >
          {/* Animated icon ring */}
          <Box sx={{ position: "relative", display: "inline-flex" }}>
            <CircularProgress
              size={72}
              thickness={3}
              sx={{
                color: theme.palette.primary.main,
                animation: "spin 1s linear infinite",
                "@keyframes spin": {
                  "0%": { transform: "rotate(0deg)" },
                  "100%": { transform: "rotate(360deg)" },
                },
              }}
            />
            <Box
              sx={{
                top: 0, left: 0,
                bottom: 0, right: 0,
                position: "absolute",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LogoutIcon
                sx={{
                  fontSize: 28,
                  color: theme.palette.primary.main,
                  animation: "pulse 1.2s ease-in-out infinite",
                  "@keyframes pulse": {
                    "0%, 100%": { opacity: 1, transform: "scale(1)" },
                    "50%": { opacity: 0.6, transform: "scale(0.85)" },
                  },
                }}
              />
            </Box>
          </Box>

          <Box sx={{ textAlign: "center" }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: theme.palette.primary.main,
                letterSpacing: "0.5px",
              }}
            >
              {logoutPhase === "done" ? "Goodbye! 👋" : "Signing you out…"}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mt: 0.5 }}
            >
              {logoutPhase === "done"
                ? "Redirecting to login…"
                : "Please wait while we securely log you out"}
            </Typography>
          </Box>

          {/* Animated dots */}
          {logoutPhase === "loading" && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {[0, 1, 2].map((i) => (
                <Box
                  key={i}
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: theme.palette.primary.main,
                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                    "@keyframes bounce": {
                      "0%, 100%": { transform: "translateY(0)", opacity: 0.4 },
                      "50%": { transform: "translateY(-10px)", opacity: 1 },
                    },
                  }}
                />
              ))}
            </Box>
          )}
        </Box>
      </Backdrop>

      {/* ── AppBar ── */}
      <AppBar position="sticky" sx={styles.appBar}>
        <Toolbar
          sx={{
            minHeight: "40px !important",
            "@media (min-width: 600px)": { minHeight: "40px !important" },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mr: 3, flexGrow: 1 }}>
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "2px" }}>
              <Typography variant="h6" component="div" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                Expendesk
              </Typography>

              {company_name &&
                company_name !== "undefined" &&
                company_name !== "null" &&
                company_name !== "N/A" &&
                company_name.trim() !== "" && (
                  <Box
                    sx={{
                      position: "relative",
                      cursor: "pointer",
                      "&:hover .company-card": { display: "block" },
                    }}
                  >
                    {/* Tag */}
                    <Box
                      sx={{
                        fontSize: "0.58rem",
                        fontWeight: 700,
                        letterSpacing: "1px",
                        color: theme.palette.primary.main,
                        border: `1px solid ${theme.palette.primary.main}`,
                        borderRadius: "3px",
                        px: "6px",
                        py: "2px",
                        userSelect: "none",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "100px",
                      }}
                    >
                      {company_name} ▾
                    </Box>

                    {/* Hover card */}
                    <Box
                      className="company-card"
                      sx={{
                        display: "none",
                        position: "absolute",
                        top: "26px",
                        left: 0,
                        backgroundColor: "background.paper",
                        border: "0.5px solid",
                        borderColor: "divider",
                        borderRadius: "8px",
                        px: 2,
                        py: 1.5,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                        zIndex: 9999,
                        minWidth: "200px",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "text.primary",
                          letterSpacing: "0.4px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {company_name}
                      </Typography>
                    </Box>
                  </Box>
                )}
            </Box>
            {(selectedRole === ROLE.USER || selectedRole === ROLE.APPROVER) && isTrial && !isTrialDateNull && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Chip
                  icon={<WorkspacePremiumIcon sx={{ fontSize: 16 }} />}
                  label="TRIAL"
                  size="small"
                  sx={{
                    height: 22,
                    fontWeight: 600,
                    backgroundColor: "#fff3cd",
                    color: "#8a6d3b",
                    border: "1px solid #ffeeba",
                  }}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    backgroundColor: "#fff8e1",
                    borderRadius: "20px",
                    px: 2,
                    py: 0.5,
                    border: "1px solid #ffe0b2",
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#8a6d3b" }}>
                    ⏳ Trial ends in {remainingDays} days
                  </Typography>
                  <Typography sx={{ color: "#d4a017" }}>|</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 500 }}>
                    📄 {withBillLeft} with physical bills left
                  </Typography>
                  <Typography sx={{ color: "#d4a017" }}>|</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 500 }}>
                    🧾 {withoutBillLeft} without physical bills left
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              {!isAdmin && (
                <>
                  {selectedRole === ROLE.APPROVER && <ApproverSentBack />}
                  {selectedRole === ROLE.USER && <SentBack />}
                </>
              )}
              <LanguageSelector />
              <RoleDropdown />
            </Box>

            <Box sx={styles.actions}>
              {!isAdmin && (
                <IconButton color="inherit">
                  <Headernotification />
                </IconButton>
              )}
              <IconButton color="inherit">
                <SettingsIcon />
              </IconButton>
              <Box
                onClick={handleProfileClick}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                  gap: 1.2,
                  px: 1,
                  transition: "all 0.2s ease-in-out",
                  "&:hover": { opacity: 0.8 },
                }}
              >
                <AccountCircleIcon sx={{ color: theme.palette.primary.main, fontSize: 24 }} />
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.primary.main,
                    fontWeight: 600,
                    textTransform: "capitalize",
                    letterSpacing: "0.3px",
                  }}
                >
                  {employee_name}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            onClick={handleClose}
          >
            <MenuItem
              onClick={handleLogout}
              disabled={isLoggingOut}
              sx={{ gap: 1 }}
            >
              <LogoutIcon fontSize="small" />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
    </>
  );
};

export default Header;

