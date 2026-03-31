import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import { PendingRegistration } from "../../../intefaces/PendingRegistration";
import { useTranslation } from "react-i18next";

interface ClientDetailsContentProps {
  client: PendingRegistration;
}

const ClientDetailsContent: React.FC<ClientDetailsContentProps> = ({ client }) => {
  const { t } = useTranslation();
  const formatDate = (value?: string) => {
    if (!value) return "-";

    const date = new Date(value);

    const day = ("0" + date.getDate()).slice(-2);
    const month = ("0" + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear().toString().slice(-2);

    return `${day}-${month}-${year}`;
  };
  return (
    <Box sx={{ p: 2 }}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.company")}
          </Typography>
          <Typography variant="body1" fontWeight={600}>
            {client.client_name}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.email")}
          </Typography>
          <Typography variant="body1">{client.email_id}</Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.contactPerson")}
          </Typography>
          <Typography variant="body1" fontWeight={600}>
            {client.contact_person_name}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.contactEmail")}
          </Typography>
          <Typography variant="body1">{client.contact_person_email_id}</Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.address")}
          </Typography>
          <Typography variant="body1">
            {client.address_line1} {client.address_line2}
          </Typography>
        </Grid>
        <Grid item xs={4}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.city")}
          </Typography>
          <Typography variant="body1">{client.city_name}</Typography>
        </Grid>
        <Grid item xs={4}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.state")}
          </Typography>
          <Typography variant="body1">{client.state_name}</Typography>
        </Grid>
        <Grid item xs={4}>
          <Typography variant="subtitle2" color="text.secondary">
            {t("clientDetailsLabels.country")}
          </Typography>
          <Typography variant="body1">{client.country_name}</Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2" color="text.secondary">
            Created On
          </Typography>
          <Typography variant="body1">
            {formatDate(client.created_on)}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ClientDetailsContent;