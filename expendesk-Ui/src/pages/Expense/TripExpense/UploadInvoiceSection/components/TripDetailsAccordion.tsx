import { getTripAccordionData } from '../../../../../components/utis/tripDetailsData';
import BasicTripAccordion from '../../../../../components/TripAccordian/BasicAccordian';


interface TripDetailsAccordionProps {
    tripData: any;
    tripId: number;
    draftFileData: any;
    savedFileData: any;
    onClearSelection?: (value: boolean) => void; 
}

const TripDetailsAccordion = ({ tripData, tripId, draftFileData, savedFileData,onClearSelection }: TripDetailsAccordionProps) => {
    console.log("tripData",tripData)
    const tripAccordionData = getTripAccordionData(tripData, tripId);
    if (!tripAccordionData) return null;

    const normalizedAccordionData = tripAccordionData.map((group: any) => {
        if (group.columns) {
            return group;
        } else if (group.ccolumns) {
            return { columns: group.ccolumns };
        }
        return group;
    });
    return (
        <BasicTripAccordion 
            title={`${tripAccordionData?.[0]?.columns?.[0]?.value ?? ""} (${tripAccordionData?.[1]?.ccolumns?.[2]?.value ?? ""})`}
            rowGroups={normalizedAccordionData}
            expandedProp={true}
            draftFileData={draftFileData}
            savedFileData={savedFileData}
            onClearSelection={(value: boolean) => {
                if (onClearSelection) {
                  onClearSelection(value); 
                }
              }}
        />
    );
};

export default TripDetailsAccordion;