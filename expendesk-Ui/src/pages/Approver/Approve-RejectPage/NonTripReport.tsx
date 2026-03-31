import React from 'react';
import { Card, CardContent, Typography, Button } from '@mui/material';
 
const NonTripReport: React.FC = () => {
  return (
    <Card sx={{ maxWidth: 345, margin: 2, padding: 2, boxShadow: 3 }}>
      <CardContent>
        <Typography gutterBottom variant="h5" component="div">
          Dummy Card
        </Typography>
        <Typography variant="body2" color="text.secondary">
          This is a dummy MUI card component for testing UI layout. You can add buttons, forms, or anything here.
        </Typography>
        <Button variant="contained" color="primary" sx={{ mt: 2 }}>
          Click Me
        </Button>
      </CardContent>
    </Card>
  );
};
 
export default NonTripReport;

