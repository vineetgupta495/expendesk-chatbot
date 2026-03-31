import React, { useRef, ChangeEvent, DragEvent } from 'react';
import { Box, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import MainCard from '../MainCard/MainCard';
import { useTranslation } from 'react-i18next';
// Define the props type
interface FileUploadAreaProps {
  onFileUpload: (files: File[]) => void;
}

const FileUploadArea: React.FC<FileUploadAreaProps> = ({ onFileUpload }) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];


  // const filterFiles = (fileList: FileList): File[] => {
  //   return Array.from(fileList).filter((file) => allowedTypes.includes(file.type));
  // };
  const allowedTypes = new Set<string>([
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
  ]);

  const filterFiles = (fileList: FileList): File[] => {
    return Array.from(fileList).filter((file) =>
      allowedTypes.has(file.type)
    );
  };
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const files = filterFiles(e.dataTransfer.files);
    if (files.length > 0) {
 

      const validFiles = files.filter((file) => file instanceof File);
      if (validFiles.length > 0) {
        onFileUpload(validFiles);
      } else {
        console.error('No valid File objects found in drop');
      }
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = filterFiles(e.target.files);
    if (files.length > 0) {

      const fileArray = Array.from(files);
      onFileUpload(fileArray);
    }
  };

  return (
    <MainCard
      sx={{
        borderRadius: 0,
        padding: 1,
        height: '270px',
        overflowY: 'hidden',
      }}
    >
      <Box
        sx={{
          border: '2px dashed #ccc',
          borderRadius: 2,
          p: 7,
          height: '100%',
          padding: '40px',
          boxSizing: 'border-box',
          textAlign: 'center',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          multiple
          accept=".png,.jpg,.jpeg,.pdf"
          onChange={handleFileInput}
        />
        <CloudUploadIcon sx={{ fontSize: 100, color: 'primary.main', mb: 2 }} />
        <Typography>{t('fileUplpaded.label')}</Typography>
      </Box>
    </MainCard>
  );
};

export default FileUploadArea;
