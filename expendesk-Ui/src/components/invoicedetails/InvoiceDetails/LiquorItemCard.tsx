import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Avatar,
  Chip,
  Grid,
} from "@mui/material";
import { Paid, LocalBar } from "@mui/icons-material";
import InvoiceField from "../InvoiceField";
import { useTranslation } from "react-i18next";

interface LiquorItemCardProps {
  item: any;
  index: number;
  selectedRow: any;
  consolidatedList: any[];
}

const LiquorItemCard: React.FC<LiquorItemCardProps> = ({
  item,
  index,
}) => {
  const {t} =useTranslation()

  return (
    <Box key={`liquor-food-${index}`} mt={2}>
      <Typography
        variant="subtitle2"
        fontWeight={600}
        color="primary"
        gutterBottom
      >
        {t("invoiceField.LiquorDetails")}
      </Typography>
      <Card
        elevation={1}
        sx={{
          px: 2,
          py: 1.5,
          borderRadius: 2,
          background: "#fff0f6",
          border: "2px solid #d81b60",
        }}
      >
        <CardContent sx={{ p: 0 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={0.5}
          >
            <Typography
              variant="body2"
              fontWeight={600}
              display="flex"
              alignItems="center"
              gap={0.5}
            >
              <LocalBar fontSize="small" /> {t("invoiceField.LIQUOR")}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Avatar
                sx={{
                  width: 20,
                  height: 20,
                  bgcolor: "#ffe0eb",
                  color: "#d81b60",
                  fontSize: 14,
                }}
              >
                <Paid fontSize="small" />
              </Avatar>
              <Typography variant="caption" color="text.secondary">
                {t("invoiceField.LiquorAmount")}:
              </Typography>
              <Chip
                label={`${item.claimed_amount ?? 0}`}
                size="small"
                color="secondary"
                variant="outlined"
              />
            </Stack>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontStyle: "italic", mb: 0.5 }}
          >
            {item.description || "Liquor expense"}
          </Typography>
          <Grid container spacing={0.5}>
            <InvoiceField label={("invoiceField.date")} value={item.item_date} />
            <InvoiceField label={("invoiceField.cgst")} value={item.cgst_amount} />
            <InvoiceField label={("invoiceField.sgst")} value={item.sgst_amount} />
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LiquorItemCard;
