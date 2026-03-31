import { Box, Button, ThemeProvider } from '@mui/material';
import CustomDialog from '../../../components/Dialog/CustomDialog';
import DataGridTable from '../../../components/DataGridaTable/DataGridTable';
import theme_for_grid from '../../../components/DataGridaTable/GridTheme';
import { Trip } from '../../../intefaces/TripListInterface';
import { GridColDef, GridRowParams } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { parseDDMMYYYY, formatToDD_MM_YYYY } from '../../../components/formatDate';
import { useTranslation } from 'react-i18next';

const ChooseTripDialog = ({
    open,
    onClose,
    trips,
    titleColor
}: {
    open: boolean;
    onClose: () => void;
    trips: Trip[];
    titleColor: string;
}) => {
    console.log("trip*",trips)
    const navigate = useNavigate();
    const { t } = useTranslation()
   const columns: GridColDef[] = [
    { 
        field: "trip_id", 
        headerName: t("expenseSelector.trip.table.TableTripId"), 
        width: 80 
    },
    {
        field: "trip_name",
        headerName: t("expenseSelector.trip.table.TableTripId"),
        width: 200,
        renderCell: (params) => (
            <span
                onClick={(e) => {
                    e.stopPropagation();
                    handleRowClick({ row: params.row } as GridRowParams);
                }}
                style={{ 
                    color: "#1976d2", 
                    textDecoration: "underline", 
                    cursor: "pointer" 
                }}
            >
                {params.value}
            </span>
        )
    },
    {
        field: "from_date",
        headerName: t("common.FromDate"),
        width: 140,
        valueGetter: (_, row: Trip) => {
            if (!row.from_date) return null;

            // SAFE parsing for YYYY-MM-DD
            const [year, month, day] = row.from_date.split("-");
            return new Date(Number(year), Number(month) - 1, Number(day));
        },
        valueFormatter: (value: any) => {
            if (!(value instanceof Date)) return "";
            const day = String(value.getDate()).padStart(2, "0");
            const month = String(value.getMonth() + 1).padStart(2, "0");
            const year = value.getFullYear();
            return `${day}-${month}-${year}`;
        }
    },
    {
        field: "to_date",
        headerName: t("common.ToDate"),
        width: 140,
        valueGetter: (_, row: Trip) => {
            if (!row.to_date) return null;

            const [year, month, day] = row.to_date.split("-");
            return new Date(Number(year), Number(month) - 1, Number(day));
        },
        valueFormatter: (value: any) => {
            if (!(value instanceof Date)) return "";
            const day = String(value.getDate()).padStart(2, "0");
            const month = String(value.getMonth() + 1).padStart(2, "0");
            const year = value.getFullYear();
            return `${day}-${month}-${year}`;
        }
    }
];


    const handleRowClick = (params: GridRowParams) => {
   
        navigate('/dashboard/expense/drafts', { 
            state: {
                trip_id: params.row.trip_id,
                trip_data: params.row,
                from_trip_selection: true,
                trip_type: "trip" 
            }
        });
    };

    return (
        <CustomDialog
            open={open}
            onClose={onClose}
            title={<span style={{ color: titleColor }}>{t("common.ChooseTrips")}</span>}
            content={
                <ThemeProvider theme={theme_for_grid}>
                    <Box sx={{ height: 300, width: '100%' }}>
                        <DataGridTable
                            rows={trips}
                            columns={columns}
                            sx={{ height: '100%' }}
                            onRowClick={handleRowClick}
                            disableRowSelectionOnClick={false}
                        />
                    </Box>
                </ThemeProvider>
            }
            actions={
                <Button onClick={onClose} variant="contained" color="primary">
                    {t("common.Close")}
                </Button>
            }
        />
    );
};

export default ChooseTripDialog;
