import CustomDialog from "../../Dialog/CustomDialog";
import { Typography,Button } from "@mui/material";
import { useTranslation } from 'react-i18next';

interface TripWithdrawnSuccessDialogProps {
    open: boolean;
    onClose: () => void;
  }
  
  const TripWithdrawnSuccessDialog: React.FC<TripWithdrawnSuccessDialogProps> = ({
    open,
    onClose
  }) => {
    const { t } = useTranslation();
    return (
      <CustomDialog
        open={open}
        onClose={onClose}
        title={
          <Typography variant="subtitle1" sx={{ color: '#f44336', fontWeight: 'bold' }}>
           {t("expenseSelector.trip.AccordionHeader.withdrawn")}
          </Typography>
        }
        content={
          <Typography>
           {t("expenseSelector.trip.AccordionHeader.tripWithdrawSuccessMsg")}
          </Typography>
        }
        actions={
          <Button
            onClick={onClose}
            variant="contained"
            color="primary"
            size="small"
          >
            OK
          </Button>
        }
      />
    );
  };
  
export default TripWithdrawnSuccessDialog;