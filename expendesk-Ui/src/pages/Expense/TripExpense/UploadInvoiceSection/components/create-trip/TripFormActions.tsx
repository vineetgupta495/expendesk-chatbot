import React from "react";
import { Grid, Button } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CardTravelIcon from "@mui/icons-material/CardTravel";
import KeyboardDoubleArrowLeft from "@mui/icons-material/KeyboardDoubleArrowLeft";
import { useTranslation } from 'react-i18next';


interface TripFormActionsProps {
  onCreateTrip: () => void;
  onGoBack: () => void;
  disableUpdateButton?: boolean;
}

const TripFormActions: React.FC<TripFormActionsProps> = ({
  onCreateTrip,
  onGoBack,
  disableUpdateButton = false,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <Grid container spacing={1} sx={{ marginTop: 0 }}>
      <Grid
        item
        xs={12}
        sm={12}
        md={9}
        lg={9}
        container
        sx={{ justifyContent: "center", marginTop: 2 }}
      >
        <Button
          variant="contained"
          startIcon={<CardTravelIcon />}
          onClick={onCreateTrip}
          fullWidth
           disabled = { disableUpdateButton}
          sx={{ bgcolor: theme.palette.primary.dark }}
        >
          {t('createNewTrip.button.create')}
        </Button>
      </Grid>
      
      <Grid
        item
        xs={12}
        sm={12}
        md={3}
        lg={3}
        sx={{ justifyContent: "center", marginTop: 2 }}
      >
        <Button
          onClick={onGoBack}
          variant="contained"
          color="secondary"
          startIcon={<KeyboardDoubleArrowLeft />}
          fullWidth
          style={{
            height: 50,
            fontSize: 14,
          }}
        >
          {t('createNewTrip.button.cancel')}
        </Button>
      </Grid>
    </Grid>
  );
};

export default TripFormActions;