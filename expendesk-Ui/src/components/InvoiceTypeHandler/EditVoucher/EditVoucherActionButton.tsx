import React from "react";
import { Grid, Button, Tooltip } from "@mui/material";

interface FormActionButtonsProps {
    onClose: () => void;
    onSave: () => void;
    saveLabel?: string;
    cancelLabel?: string;
    isDisabled?: boolean;
    tooltip?:string;
}

const FormActionButtons: React.FC<FormActionButtonsProps> = ({
    onSave,
    saveLabel ,
    isDisabled,
    tooltip
}) => {
    return (
        <Grid
            item
            xs={12}
            display="flex"
            justifyContent="flex-end"
            gap={1}
            sx={{ mt: 2 }}
        >
            <Tooltip title={tooltip} arrow>
            <Button
                variant="contained"
                color="primary"
                onClick={onSave}
                disabled={isDisabled}
                sx={{ borderRadius: 2, px: 1, boxShadow: 3 }}
            >
                {saveLabel}
            </Button>
            </Tooltip>
        </Grid>
    );
};

export default FormActionButtons;
