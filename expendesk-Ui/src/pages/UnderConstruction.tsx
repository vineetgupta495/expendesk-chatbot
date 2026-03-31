import React from 'react';
import { Box, Typography, Container } from '@mui/material';

const UnderConstruction: React.FC = () => {
  return (
    <Container
      maxWidth="sm"
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        backgroundColor: '#f5f5f5',
        padding: 3,
        boxSizing: 'border-box',
      }}
    >
      <Box
        component="img"
        src="https://cdn-icons-png.flaticon.com/512/847/847969.png"
        alt="Under Construction"
        sx={{ width: 150, mb: 2 }}
      />
      <Typography variant="h4" gutterBottom>
        🚧 Under Construction 🚧
      </Typography>
      <Typography variant="body1" color="textSecondary">
        We are working hard to bring you this page soon.
      </Typography>
      <Typography variant="body2" color="textSecondary" mt={2}>
        Thank you for your patience!
      </Typography>
    </Container>
  );
};

export default UnderConstruction;
