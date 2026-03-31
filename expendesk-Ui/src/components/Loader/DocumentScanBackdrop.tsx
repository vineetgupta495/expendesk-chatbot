import React from 'react';
import Backdrop from '@mui/material/Backdrop';
import Lottie from 'lottie-react';
import document_scan_animation from '../../animations/Document_scan.json';

interface DocumentScanBackdropProps {
  open: boolean;
}

const DocumentScanBackdrop: React.FC<DocumentScanBackdropProps> = ({ open }) => {
  return (
    <Backdrop
      sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
      open={open}
    >
      <Lottie
        animationData={document_scan_animation}
        loop={true}
        style={{ width: "220px", height: "220px" }}
      />
    </Backdrop>
  );
};

export default DocumentScanBackdrop;
