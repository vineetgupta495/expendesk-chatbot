import { useEffect, useState } from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [employeeName, setEmployeeName] = useState('');

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    const name = authService.getEmployeeName();
    if (name) {
      setEmployeeName(name);
    }
  }, [navigate]);

  const handleLogout = () => {
    authService.logout();
  };

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom>
          Hello {employeeName}
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          This page is under construction
        </Typography>
        <Button 
          variant="contained" 
          color="secondary" 
          onClick={handleLogout}
          sx={{ mt: 4 }}
        >
          Logout
        </Button>
      </Box>
    </Container>
  );
} 