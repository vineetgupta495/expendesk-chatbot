import React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import CustomTextInputField from '../../../InputFields/InputTextField';
import { HotelLineItems } from '../../../../intefaces/InvoiceTypeInterface';
import LocalBarIcon from "@mui/icons-material/LocalBar";
import CustomTooltip from '../../../ToolTip/ToolTip';
import MainCard from '../../../MainCard/MainCard';
import { useTranslation } from 'react-i18next';

interface LiquorItemsListProps {
  items: HotelLineItems[];
}

const LiquorItemsList: React.FC<LiquorItemsListProps> = ({ items }) => {
  const {t} =useTranslation()
  if (!items || items.length === 0) return null;

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center"}}>
        <Typography variant="h6" sx={{  mr: 1 ,marginBottom:"10px"}}>
          {t("invoiceTypehandler.commonFields.LiquorItems")}
        </Typography>
        <CustomTooltip
          title={t("invoiceTypehandler.commonFields.LiquorTooltip")}
          placement="top"
        >
          <LocalBarIcon
            fontSize="medium"
            color="error"
            sx={{ position: "relative" }}
          />
        </CustomTooltip>
      </Box>
      <MainCard>
      {items.map((item, index) => (
        
        <Grid container spacing={2} key={item.voucher_detail_id || index} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}>
            <CustomTextInputField
              label={t("invoiceTypehandler.commonFields.Description")}
              name={`liquor_description_${index}`}
              value={item.description || ''}
              onChange={() => { }}
              disabled
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <CustomTextInputField
              label={t("invoiceTypehandler.commonFields.Amount")}
              name={`liquor_amount_${index}`}
              value={item.amount || ''}
              onChange={() => { }}
              disabled
            />
          </Grid>
        </Grid>

      ))}
      </MainCard>
    </>
  );
};

export default LiquorItemsList;