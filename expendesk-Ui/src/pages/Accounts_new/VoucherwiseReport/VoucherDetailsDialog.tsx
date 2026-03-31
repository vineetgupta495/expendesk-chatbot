import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Grid,
  Divider,
  Box,
} from '@mui/material';
import { Receipt } from '@mui/icons-material';
import { VoucherData } from './VoucherDatatype';
import VoucherStatusChip from './VoucherStatusChip';

interface VoucherDetailsDialogProps {
  open: boolean;
  voucher: VoucherData | null;
  onClose: () => void;
}

const VoucherDetailsDialog: React.FC<VoucherDetailsDialogProps> = ({
  open,
  voucher,
  onClose,
}) => {
  if (!voucher) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          Voucher Details - {voucher.voucher_id}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Employee Name
            </Typography>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              {voucher.employee_name}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Department
            </Typography>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              {voucher.department_name}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Category
            </Typography>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              {voucher.expense_type_name}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Claimed
            </Typography>
            <Typography variant="h6" color="primary" fontWeight="bold" gutterBottom>
              ${voucher.claimed_amount}
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              Approved
            </Typography>
            <Typography variant="h6" color="primary" fontWeight="bold" gutterBottom>
              ${voucher.approved_amount}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Status
            </Typography>
            <Box sx={{ mb: 2 }}>
              <VoucherStatusChip status={voucher.expense_status} size="medium" />
            </Box>

            <Typography variant="subtitle2" color="text.secondary">
              Submission Date
            </Typography>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              {voucher.submitted_date ? new Date(voucher.submitted_date).toLocaleDateString() : 'N/A'}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Approval Date
            </Typography>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              {voucher.approvalDate
                ? new Date(voucher.approvalDate).toLocaleDateString()
                : 'N/A'}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary">
              Approver
            </Typography>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              {voucher.approver || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" color="text.secondary">
              Description
            </Typography>
            <Typography variant="body1" gutterBottom>
              {voucher.description}
            </Typography>
          </Grid>

          {voucher.has_image && (
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Voucher Image
              </Typography>
              <Box
                sx={{
                  border: '2px dashed #ccc',
                  borderRadius: 2,
                  p: 4,
                  textAlign: 'center',
                  bgcolor: '#f9f9f9',
                }}
              >
                <Receipt sx={{ fontSize: 48, color: '#ccc', mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Voucher image would be displayed here
                </Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
        <Button variant="contained" color="primary">
          Download Receipt
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VoucherDetailsDialog;