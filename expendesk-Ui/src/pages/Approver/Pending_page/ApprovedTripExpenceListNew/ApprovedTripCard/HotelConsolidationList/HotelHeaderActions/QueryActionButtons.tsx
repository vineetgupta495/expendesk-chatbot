// components/QueryActionButtons.tsx
import React from 'react';
import UndoIcon from '@mui/icons-material/Undo';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ActionButton from './ActionButton';
import { useTranslation } from 'react-i18next';

interface QueryActionButtonsProps {
  onRevertQuery: () => void;
  onShowQueryDetails: () => void;
  disabled?: boolean;
  show?: boolean;
}

const QueryActionButtons: React.FC<QueryActionButtonsProps> = ({
  onRevertQuery,
  onShowQueryDetails,
  disabled = false,
  show = false
}) => {
  const {t} =useTranslation()
  if (!show) return null;

  return (
    <>
      <ActionButton
        variant="contained"
        color="primary"
        label={t("common.button.RevertQuery")}
        icon={<UndoIcon />}
        onClick={onRevertQuery}
        disabled={!show}
        minWidth="120px"
        maxWidth="150px"
      />
      <ActionButton
        variant="outlined"
        color="info"
        label={t("common.button.QueryDetails")}
        icon={<VisibilityIcon />}
        onClick={onShowQueryDetails}
        disabled={!show}
        minWidth="120px"
        maxWidth="160px"
      />
    </>
  );
};

export default QueryActionButtons;
