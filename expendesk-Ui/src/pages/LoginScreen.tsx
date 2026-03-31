import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Box,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Link,
  Container,
  Grid,
  CircularProgress,
} from "@mui/material"
import { Visibility, VisibilityOff } from "@mui/icons-material"
import Lottie from "lottie-react"
import { Login_Animation } from "../animations/loginAnimation"
import Logo from "../components/Logo"
import { authService } from "../services/api"
import CustomAlert from "../components/Alert/CustomAlert"

export default function LoginScreen() {
  const navigate = useNavigate();
  const [tenantId, setTenantId] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [alert, setAlert] = useState({
    open: false,
    type: "error" as "success" | "error",
    message: "",
  });

  const onAlertClose = () => {
    setAlert({ ...alert, open: false });
  };

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault()
  //   setError("")

  //   if (!tenantId || !email || !password) {
  //     setError("All fields are required")
  //     return
  //   }

  //   setIsLoading(true)

  //   try {
  //     const data = await authService.login(tenantId, email, password)

  //     if (data.error) {
  //       setError(data.error)
  //       return
  //     }

  //     navigate('/dashboard')
  //   } catch (error: any) {
  //     if (error.response && error.response.data && error.response.data.error) {
  //       setError(error.response.data.error)
  //     } else {
  //       setError("An error occurred during login")
  //     }
  //   } finally {
  //     setIsLoading(false)
  //   }
  // }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!tenantId || !email || !password) {
      setAlert({
        open: true,
        type: "error",
        message: "All fields are required",
      });
      return;
    }

    setIsLoading(true);

    try {
      const data = await authService.login(tenantId, email, password);

      if (data.error) {
        setAlert({
          open: true,
          type: "error",
          message: data.error,
        });
        return;
      }

      // ✅ Trial check
      if (data.subscription_mode === "T") {
        const trialStartDate = new Date(data.trial_start_date);
        const trialDays = Number(data.trial_days);

        const expiryDate = new Date(trialStartDate);
        expiryDate.setDate(expiryDate.getDate() + trialDays);

        const today = new Date();

        if (today > expiryDate) {
          authService.logout();

          setAlert({
            open: true,
            type: "error",
            message: "Your trial login date has exceeded.",
          });

          return;
        }
      }

      navigate("/dashboard");
    } catch (error: any) {
      setAlert({
        open: true,
        type: "error",
        message:
          error.response?.data?.error || "An error occurred during login",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container
      maxWidth={false}
      sx={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f0f2f5",
        padding: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          backgroundColor: "white",
          borderRadius: "8px",
          overflow: "hidden",
          width: { xs: "95%", sm: "90%", md: "85%" },
          maxWidth: "1400px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        {/* Left side with Lottie animation */}
        <Grid item xs={12} md={6} sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 3,
          backgroundColor: '#f8f9fa',
          minHeight: { xs: '300px', md: '100%' }
        }}>
          <Lottie
            animationData={Login_Animation}
            style={{
              width: '100%',
              maxWidth: '500px',
              height: 'auto'
            }}
            loop={true}
            autoplay={true}
          />
        </Grid>

        <Box
          sx={{
            flex: { xs: "1", md: "0.55" },
            padding: { xs: "2rem 1.5rem", md: "3rem 4rem" },
            display: "flex",
            flexDirection: "column",
            minWidth: { md: "400px" }
          }}
        >
          <Box sx={{ marginBottom: "2rem" }}>
            <Logo />
          </Box>

          <Box component="form" onSubmit={handleSubmit} sx={{ width: "100%" }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                color: "#9575cd",
                textAlign: "center",
                marginBottom: "0.5rem",
              }}
            >
              Hi, Welcome Back
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: "#666",
                textAlign: "center",
                marginBottom: "1.5rem",
              }}
            >
              Enter your credentials to continue
            </Typography>

            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                marginBottom: "1rem",
                textAlign: "center",
              }}
            >
              Sign in with Email address
            </Typography>

            <TextField
              fullWidth
              label="Tenant ID"
              variant="outlined"
              margin="normal"
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              sx={{
                marginBottom: "1rem",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />

            <TextField
              fullWidth
              label="Email Address / Username"
              variant="outlined"
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{
                marginBottom: "1rem",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              variant="outlined"
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                marginBottom: "0.5rem",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />

            <Grid container spacing={2} alignItems="center" sx={{ marginBottom: "1.5rem" }}>
              <Grid item xs={12} sm={8}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      sx={{
                        color: "#9575cd",
                        "&.Mui-checked": {
                          color: "#9575cd",
                        },
                        pl: 0
                      }}
                    />
                  }
                  label={<Typography variant="body2">Remember me</Typography>}
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={{ textAlign: { sm: 'right' } }}>
                <Link href="#" variant="body2" sx={{ color: "#9575cd" }}>
                  Forgot password?
                </Link>
              </Grid>
            </Grid>

            {error && (
              <Typography
                variant="body2"
                sx={{
                  color: "error.main",
                  textAlign: "center",
                  marginBottom: "1rem",
                }}
              >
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
                "&:hover": {
                  backgroundColor: "#7e57c2",
                },
              }}
            >
              {isLoading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Sign In"
              )}
            </Button>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/')}
                sx={{
                  color: "#9575cd",
                  cursor: 'pointer',
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Back to Landing Page
              </Link>
            </Box>
          </Box>
        </Box>
      </Box>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={onAlertClose}
      />
    </Container>
  );
} 