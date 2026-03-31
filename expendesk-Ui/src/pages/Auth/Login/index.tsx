import { Box, Container, Grid } from "@mui/material";
import Lottie from "lottie-react";
import loginAnimation from "../../../animations/Login_Animation.json";
import LoginForm from "./components/LoginForm";

const LoginScreen = () => {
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
            animationData={loginAnimation} 
            style={{ 
              width: '100%',
              maxWidth: '500px',
              height: 'auto'
            }}
            loop={true}
            autoplay={true}
          />
        </Grid>

        {/* Right side with login form */}
        <LoginForm />
      </Box>
    </Container>
  );
};

export default LoginScreen; 