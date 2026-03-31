import React from "react";
import { Box, IconButton } from "@mui/material";
import ArrowCircleLeftTwoToneIcon from '@mui/icons-material/ArrowCircleLeftTwoTone';
import ArrowCircleRightTwoToneIcon from '@mui/icons-material/ArrowCircleRightTwoTone';

interface NavigationComponentProps {
  currentIndex: number;
  totalItems: number;
  onNext: () => void;
  onPrevious: () => void;
}

const NavigationComponent: React.FC<NavigationComponentProps> = ({
  currentIndex,
  totalItems,
  onNext,
  onPrevious
}) => {
  return (
    <Box sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      top: 0,
      zIndex: 1000,
      gap: 2,
    }}>
      <IconButton
        size="large"
        onClick={onPrevious}
        disabled={currentIndex === 0}
        sx={{
          backgroundColor: 'transparent',
          border: 'none',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            transform: 'none',
          }
        }}
      >
        <ArrowCircleLeftTwoToneIcon sx={{
          color: currentIndex === 0
            ? 'rgba(0, 0, 0, 0.26)'
            : '#1976d2',
          fontSize: '2.2rem',
        }} />
      </IconButton>
      
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        minWidth: '70px',
        justifyContent: 'center',
        typography: 'body2',
        fontWeight: 600,
        color: '#424242',
        padding: '0 12px',
        fontSize: '0.9rem',
        letterSpacing: '0.25px'
      }}>
        {`${currentIndex + 1} of ${totalItems}`}
      </Box>
      
      <IconButton
        size="large"
        onClick={onNext}
        disabled={currentIndex === totalItems - 1}
        sx={{
          backgroundColor: 'transparent',
          border: 'none',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            transform: 'none',
          }
        }}
      >
        <ArrowCircleRightTwoToneIcon sx={{
          color: currentIndex === totalItems - 1
            ? 'rgba(0, 0, 0, 0.26)'
            : '#1976d2',
          fontSize: '2.2rem',
        }} />
      </IconButton>
    </Box>
  );
};

export default NavigationComponent;

