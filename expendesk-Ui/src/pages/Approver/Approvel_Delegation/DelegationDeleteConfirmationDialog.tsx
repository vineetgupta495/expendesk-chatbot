import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import CustomDialog from '../../../components/Dialog/CustomDialog';
import WarningIcon from '@mui/icons-material/Warning';

interface DelegationDeleteConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'delete' | 'warning' | 'info';
  isLoading?: boolean;
}

const DelegationDeleteConfirmationDialog: React.FC<DelegationDeleteConfirmationDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'warning',
  isLoading = false
}) => {
  const getVariantProps = () => {
    switch (variant) {
      case 'delete':
        return {
          titleBarColor: '#d32f2f',
          confirmButtonColor: 'error' as const,
          icon: <WarningIcon sx={{ color: '#d32f2f', mr: 1 }} />
        };
      case 'warning':
        return {
          titleBarColor: '#ed6c02',
          confirmButtonColor: 'warning' as const,
          icon: <WarningIcon sx={{ color: '#ed6c02', mr: 1 }} />
        };
      case 'info':
      default:
        return {
          titleBarColor: '#1976d2',
          confirmButtonColor: 'primary' as const,
          icon: <WarningIcon sx={{ color: '#1976d2', mr: 1 }} />
        };
    }
  };

  const { titleBarColor, confirmButtonColor, icon } = getVariantProps();

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={title}
      titleBarColor={titleBarColor}
      maxWidth="sm"
      fullWidth
      showCloseIcon={true}
      content={
        <Box sx={{ py: 2, px: 1 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'flex-start',
            mb: 2
          }}>
            {icon}
            <Typography 
              variant="body1" 
              sx={{ 
                fontSize: '1rem',
                lineHeight: 1.5
              }}
            >
              {message}
            </Typography>
          </Box>
        </Box>
      }
      actions={
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button 
            variant="outlined" 
            onClick={onClose}
            disabled={isLoading}
            sx={{ minWidth: '80px' }}
          >
            {cancelText}
          </Button>
          <Button 
            variant="contained" 
            color={confirmButtonColor}
            onClick={handleConfirm}
            disabled={isLoading}
            sx={{ minWidth: '80px' }}
          >
            {isLoading ? 'Processing...' : confirmText}
          </Button>
        </Box>
      }
    />
  );
};

export default DelegationDeleteConfirmationDialog;
