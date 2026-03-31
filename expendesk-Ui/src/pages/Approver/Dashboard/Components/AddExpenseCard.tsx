
import React from "react";

// material-ui
import { useTheme } from "@mui/material/styles";
import {
    Box,
    Button,
    List,
} from "@mui/material";

// project imports
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router";

// props type
interface UploadLightCardProps {
    isLoading?: boolean;
}

const AddExpenseCard: React.FC<UploadLightCardProps> = ({ isLoading = false }) => {
    const navigate = useNavigate();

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
                        Add Expense
                    </Button>
                </List>
            </Box>




        </>
    );
};

export default AddExpenseCard;
