import { createTheme } from "@mui/material/styles";
import "@mui/x-data-grid/themeAugmentation";

const theme_for_grid = createTheme({
    components: {
        MuiDataGrid: {
            styleOverrides: {
                root: {
                    "& .MuiDataGrid-columnHeaders": {
                        position: "sticky",
                        color: "#7a14db",
                    },
                },
            },
        },
    },
});
export default theme_for_grid;