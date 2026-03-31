import { IconButton } from "@mui/material";
import CustomTooltip from "../../ToolTip/ToolTip";
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

interface WithdrawButtonProps {
    onWithdrawTrip: () => void;
  }
  
  const WithdrawButton: React.FC<WithdrawButtonProps> = ({ onWithdrawTrip }) => {
    const { t } = useTranslation();
    return (
      <CustomTooltip title={t("expenseSelector.trip.AccordionHeader.WithdrawTrip")} placement="top">
        <IconButton
          aria-label="withdraw-trip"
          color="error"
          onClick={onWithdrawTrip}
        >
          <DeleteIcon />
        </IconButton>
      </CustomTooltip>
    );
  };

  export default WithdrawButton