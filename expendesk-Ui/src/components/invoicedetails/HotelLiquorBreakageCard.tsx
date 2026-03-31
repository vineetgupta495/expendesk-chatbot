import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Avatar,
  Chip,
  Grid
} from '@mui/material';
import { LocalBar, Paid } from '@mui/icons-material';
import InvoiceField from './InvoiceField';
import InlineApproveReject from '../utis/approve_reject_utils/InlineApproveReject';
import { formatDate } from '../formatDate';

interface LiquorItem {
  claimed_amount?: number;
  description?: string;
  item_date?: string;
  cgst_amount?: string;
  sgst_amount?: string;
  [key: string]: any; // To support all necessary fields for workflow
}

interface HotelLiquorBreakageCardProps {
  liquorItems: LiquorItem[];
  selectedRow: any;
  consolidatedList: any[];
  onApprove?: (index: number, payload: any) => void;
  onRejectSubmit: (index: number, payload: any) => void;
}

const HotelLiquorBreakageCard: React.FC<HotelLiquorBreakageCardProps> = ({
  liquorItems,
  selectedRow,
  consolidatedList,
  onApprove,
  onRejectSubmit,
}) => {
  if (!liquorItems || liquorItems.length === 0) return null;

  return (
    <>
      {liquorItems.map((item, index) => {
        const enrichedRow = {
          ...selectedRow,
          ...item,
          voucher_id: selectedRow.voucher_id, // keep voucher_id from parent
        };

        return (
          <Box key={`liquor-hotel-${index}`} mt={2}>
            <Typography variant="subtitle2" fontWeight={600} color="primary" gutterBottom>
              Service Breakage
            </Typography>

            <Card
              elevation={1}
              sx={{
                px: 2,
                py: 1.5,
                borderRadius: 2,
                background: '#fff0f6',
                border: '2px solid #d81b60',
              }}
            >
              <CardContent sx={{ p: 0 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                  <Typography variant="body2" fontWeight={600} display="flex" alignItems="center" gap={0.5}>
                    <LocalBar fontSize="small" /> LIQUOR
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar
                      sx={{
                        width: 20,
                        height: 20,
                        bgcolor: '#ffe0eb',
                        color: '#d81b60',
                        fontSize: 14,
                      }}
                    >
                      <Paid fontSize="small" />
                    </Avatar>
                    <Typography variant="caption" color="text.secondary">
                      Claimed Amount:
                    </Typography>
                    <Chip
                      label={`₹ ${selectedRow.claimed_amount ?? 0}`}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  </Stack>
                </Stack>

                <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', mb: 0.5 }}>
                  {item.description || 'Liquor expense'}
                </Typography>

                <Grid container spacing={0.5}>
                  <InvoiceField label="Date" value={formatDate(item.item_date || "")} />
                  <InvoiceField label="CGST" value={item.cgst_amount} />
                  <InvoiceField label="SGST" value={item.sgst_amount} />
                </Grid>

                <Box mt={1}>
                  <InlineApproveReject
                    defaultAmount={selectedRow.claimed_amount ?? 0}
                    selectedRow={enrichedRow}
                    consolidatedList={consolidatedList}
                    // source="trip"
                    onApprove={(payload) => onApprove?.(index, payload)}
                    onRejectSubmit={(payload) => onRejectSubmit(index, payload)} index={0} markAsApproved={function (index: number): void {
                      throw new Error('Function not implemented.');
                    } }                  />
                </Box>
              </CardContent>
            </Card>
          </Box>
        );
      })}
    </>
  );
};

export default HotelLiquorBreakageCard;
