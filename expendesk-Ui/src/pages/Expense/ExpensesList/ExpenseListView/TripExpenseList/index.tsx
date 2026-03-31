import { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { GetDraftTrip } from '../../../../../server/api/getDraftTrip';
import { GetSubmittedTrip } from '../../../../../server/api/getSubmittedTrip';
import { authService } from '../../../../../services/api';
import TripCard from './TripCard'; // Adjust path as needed
import { TripData } from '../../../../../intefaces/TripDataInterface';
import LoadingBackdrop from '../../../../../components/Loader/Loader';

interface TripExpenseListProps {
    tripstatus: string;
    from_dashboard?: string;
    trip_id?: string;
    trip_name?: string;
}
const TripExpenseList: React.FC<TripExpenseListProps> = ({ tripstatus, from_dashboard, trip_id, trip_name }) => {
    const [loading, setLoading] = useState(true);
    const [rows, setRows] = useState<TripData[]>([]);
    const [isLoading,setIsloading] = useState<boolean>(false);

    const employee_id = parseInt(authService.getEmployeeId()?.toString() || "0", 10);

    // console.log("tripstatus", tripstatus);
    // console.log("from_dashboard", from_dashboard);
    // console.log("trip_id", trip_id);
    // console.log("trip_name", trip_name);

    const fetchTripData = async () => {
        try {
            //setIsloading(true)
            const draftResponse = await GetDraftTrip(employee_id);
            const submittedResponse = await GetSubmittedTrip(employee_id);

            const draftData = await draftResponse.data;
            const submittedData = await submittedResponse.data;

            const mergedData = [...draftData, ...submittedData];

            

            let filteredData: Partial<TripData>[] = [];

            // if (from_dashboard === 'Y' && trip_id !== undefined && trip_name !== undefined) {
            //     filteredData = mergedData
            //         .filter((item: any) =>
            //             item.trip_id === trip_id &&
            //             item.trip_name === trip_name &&
            //             (tripstatus === 'all' || item.expense_status === tripstatus)
            //         )
            //         .map((item: any) => ({
            //             trip_id: item.trip_id,
            //             trip_name: item.trip_name,
            //             from_date: item.from_date,
            //             to_date: item.to_date,
            //             amount: item.amount,
            //             expense_status: item.expense_status,
            //             project_code_list: item.project_id,
            //         }));
            if (from_dashboard === 'Y') {
                filteredData = mergedData.map((item: any) => ({
                  trip_id: item.trip_id,
                  trip_name: item.trip_name,
                  from_date: item.from_date,
                  to_date: item.to_date,
                  amount: item.amount,
                  expense_status: item.expense_status,
                  project_id: item.project_id,
                }));
              
              
            } else {
                filteredData = mergedData
                    .filter((item: any) =>
                        tripstatus === "all" ? true : item.expense_status === tripstatus
                    )
                    .map((item: any) => ({
                        trip_id: item.trip_id,
                        trip_name: item.trip_name,
                        from_date: item.from_date,
                        to_date: item.to_date,
                        amount: item.amount,
                        expense_status: item.expense_status,
                        project_code_list: item.project_id,
                    }));
            }

            setRows(filteredData as TripData[]);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching trip data:", error);
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchTripData();
    }, [tripstatus]);


    // if (loading) {
    //     return (
    //         <Box sx={{ p: 3 }}>
    //             <Typography>Loading...</Typography>
    //         </Box>
    //     );
    // }

    return (
        <>
        <LoadingBackdrop open={loading} />
        <Box>
            {rows.map((trip, index) => (
                <TripCard key={trip.trip_id || index} trip={trip} from_dashboard = {from_dashboard}
                selectedTripId={trip_id}
                selectedTripName={trip_name}
    />
            ))}
        </Box>
        </>
    );
};

export default TripExpenseList;

