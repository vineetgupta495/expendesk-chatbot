import React from "react";
import { Grid, Typography, IconButton, Box } from "@mui/material";
import CustomTooltip from "../../ToolTip/ToolTip";
import WithdrawButton from "./WithdrawButton";
import ClearIcon from "@mui/icons-material/Clear";
import { useTranslation } from 'react-i18next';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { AccordionRowGroup } from "../BasicAccordian";




interface AccordionHeaderProps {
  title: string;
  hasFileData: boolean;
  expanded: boolean;
  onWithdrawTrip: () => void;
  onClearSelection: (status: boolean) => void;
  showCrossButton?: boolean;
  expandIcon?: React.ReactNode; 
  showBackIcon?:boolean;
  path?:string;
  rowGroups? :AccordionRowGroup[];
}

type TripPayload = {
  trip_id: string | null;
  from_date: string | null;
  to_date: string | null;
  employee_id: string;
  employee_name: string | null;
  expense_status: string;
  trip_name: string | null;
  amount: string;
  remarks: string | null;
  project_id: string[];
  cost_id: string[];
  city_id: string[];
  id: number;
  trip: string;
  from_dashboard: string;
};


/* ===================== CONSTANTS ===================== */

const LABEL_TO_KEY_MAP: Record<string, keyof TripPayload> = {
  "Trip Name": "trip_name",
  "Trip ID": "trip_id",
  "Journey From Date": "from_date",
  "Journey To Date": "to_date",
  "Project Code(s)": "project_id"
};

const DEFAULT_TRIP_PAYLOAD: TripPayload = {
  trip_id: null,
  from_date: null,
  to_date: null,
  employee_id: "2",
  employee_name: null,
  expense_status: "D",
  trip_name: null,
  amount: "0",
  remarks: null,
  project_id: [],
  cost_id: [],
  city_id: [],
  id: 2,
  trip: "Y",
  from_dashboard: "Y"
};

/* ===================== HELPERS ===================== */

const applyColumnToPayload = (
  payload: TripPayload,
  column: { label?: string; value?: unknown }
) => {
  if (!column.label) return;

  const key = LABEL_TO_KEY_MAP[column.label];
  if (!key) return;

  if (key === "project_id") {
    payload.project_id =
      typeof column.value === "string"
        ? column.value.split(",").map(v => v.trim())
        : [];
    return;
  }

  payload[key] = column.value as never;
};

const convertAccordionDataToPayload = (
  inputData: AccordionRowGroup[]
): TripPayload => {
  const result: TripPayload = { ...DEFAULT_TRIP_PAYLOAD };

  inputData.forEach(section =>
    section.columns.forEach(column =>
      applyColumnToPayload(result, column)
    )
  );

  return result;
};


const AccordionHeader: React.FC<AccordionHeaderProps> = ({
  title,
  onWithdrawTrip,
  onClearSelection,
  showCrossButton = true,
  expandIcon,
  showBackIcon,
  path,
  rowGroups
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const handleBackNavigation = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const pathBAck = "/dashboard/expense/drafts";
    if (path) {
      const payload = convertAccordionDataToPayload(rowGroups ?? []);
  
      navigate(pathBAck, { state: payload });
    } else {
      navigate(-1); // Optional fallback
    }
  };
  
  
  return (
    <Grid container>
  <Grid item xs={11}>
    <div style={{ 
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center", 
      width: "100%" 
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {expandIcon && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {expandIcon}
          </Box>
        )}
        <Typography variant="body1" fontWeight="bold" sx={{lineHeight:"2.5"}}>
          {title}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {showCrossButton && (
          <>
            <WithdrawButton onWithdrawTrip={onWithdrawTrip} />
            <CustomTooltip title={t("expenseSelector.trip.AccordionHeader.cancle")} placement="top">
              <IconButton>
                <ClearIcon color="error" onClick={() => onClearSelection(true)} />
              </IconButton>
            </CustomTooltip>
          </>
        )}

       
        {showBackIcon && (
          <CustomTooltip
          title= {t("expenseSelector.trip.AccordionHeader.back")}
          placement="top"
        >
          <IconButton
         sx={{ ml: "20px" }}
          onClick={handleBackNavigation}
          >
            <ArrowBackIcon />
          </IconButton>
          </CustomTooltip>
        )}
      </Box>
    </div>
  </Grid>
</Grid>
  );
};

export default AccordionHeader;
