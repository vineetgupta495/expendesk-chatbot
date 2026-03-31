import React from 'react';
import Backdrop from '@mui/material/Backdrop';
import Lottie from 'lottie-react';
import loading_animation from '../../animations/loading.json';

interface LoadingBackdropProps {
  open: boolean;
}

const LoadingBackdrop: React.FC<LoadingBackdropProps> = ({ open }) => {
  return (
    <Backdrop
      sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
      open={open}
    >
      <Lottie
        animationData={loading_animation}
        style={{ width: "200px", height: "200px" }}
      />
    </Backdrop>
  );
};

export default LoadingBackdrop;
