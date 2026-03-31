
import React from "react";
import { useTheme } from "@mui/material/styles";
import {
    Box,
    Button,
    List,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

// props type
interface UploadLightCardProps {
    isLoading?: boolean;
}

const AddExpenseCard: React.FC<UploadLightCardProps> = ({ isLoading = false }) => {
    const navigate = useNavigate();
    const {t} =useTranslation()
    const navigateToCreateTrip = () => {
        navigate("/dashboard/expense/progress");
    };

    return (
        <>




            <Box sx={{ p: 1.5 }}>
                <List sx={{ py: 0 }}>
                    <Button
                        component="label"
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={navigateToCreateTrip}
                        color="secondary"
                        sx={{
                            height: 40,
                            fontWeight: 600,
                            fontSize: "1rem",
                        }}
                    >
                        {t("common.AddExpense")}
                    </Button>
                </List>
            </Box>




        </>
    );
};

export default AddExpenseCard;
