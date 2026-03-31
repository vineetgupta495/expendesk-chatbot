import React, { useEffect, useState } from "react";
import { Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTheme, Theme } from "@mui/material/styles";
import AccordionHeader from "./components/AccordionHeader";
import AccordionContent from "./components/AccordionContent";
import TripWithdrawnSuccessDialog from "./components/TripWithdrawnSuccessDialog";
import TripWithdrawDialog from "./components/TripWithdrawDialog";
import { useTripWithdraw } from "./components/useTripWithdraw";
import { useTranslation } from 'react-i18next';
import CustomTooltip from "../ToolTip/ToolTip";

interface AccordionColumn {
  label?: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
}

export interface AccordionRowGroup {
  columns: AccordionColumn[];
}

interface BasicAccordionProps {
  title: string;
  rowGroups: AccordionRowGroup[];
  expandedProp?: boolean;
  draftFileData?: any[];
  savedFileData?: any[];
  voucher_data?: any[];
  onClearSelection?: (value: boolean) => void;
  showCrossButton?: boolean; 
  showBackIcon ?:boolean;
  path?:string;
}



const BasicTripAccordion: React.FC<BasicAccordionProps> = ({
  title,
  rowGroups,
  expandedProp = false,
  draftFileData,
  savedFileData,
  voucher_data,
  onClearSelection,
  showCrossButton = true,
  showBackIcon= true,
  path
}) => {
  const theme = useTheme() as Theme;
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState<boolean>(expandedProp);
  
  const trip_id = rowGroups[0]?.columns[1]?.value as number;
  
  const {
    isTripWithDrawDialogOpen,
    isTripWithdrawn,
    isProcessing,
    handleWithdrawTrip,
    handleConfirmWithdraw,
    handleCancelWithdraw,
    handleSuccessClose
  } = useTripWithdraw(trip_id, onClearSelection)

  // Sync internal state with prop when it changes
  useEffect(() => {
    setExpanded(expandedProp);
  }, [expandedProp]);

  const handleAccordionChange = (
    event: React.SyntheticEvent,
    isExpanded: boolean
  ): void => {
    setExpanded(isExpanded);
  };

  const hasFileData = (draftFileData?.length ?? 0) > 0 || 
                     (savedFileData?.length ?? 0) > 0 || 
                     (voucher_data?.length ?? 0) > 0;

const handleClearSelection = () => {
if (onClearSelection) {
    onClearSelection(true); 
}
};


  return (
    <>
      <Accordion
        sx={{
          bgcolor: theme.palette.secondary.customShades?.[200],
        }}
        expanded={expanded}
        onChange={handleAccordionChange}
      >
        <AccordionSummary
          expandIcon={null}
          aria-controls="panel1a-content"
          id="panel1a-header"
          sx={{
            bgcolor: theme.palette.secondary.customShades?.[200],
            height: "15px !important",
            minHeight: "40px !important",
          }}
        >
          <AccordionHeader
            title={title}
            hasFileData={hasFileData}
            expanded={expanded}
            onWithdrawTrip={handleWithdrawTrip}
            onClearSelection={handleClearSelection}
            showCrossButton={showCrossButton}
            showBackIcon={showBackIcon}
            path={path}
            rowGroups={rowGroups}
            expandIcon={
              <CustomTooltip
              title={expanded ? t("expenseSelector.trip.AccordionHeader.showLess") : t("expenseSelector.trip.AccordionHeader.showMore")}
              placement="top"
            >
              <ExpandMoreIcon 
                style={{ 
                  color: "#040404", 
                  fontSize: "2rem",
                  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.3s ease'
                }} 
              />
              </CustomTooltip>
            }
          />
        </AccordionSummary>
        
        <AccordionDetails>
          <AccordionContent rowGroups={rowGroups} />
        </AccordionDetails>
      </Accordion>

      <TripWithdrawDialog
        open={isTripWithDrawDialogOpen}
        onClose={handleCancelWithdraw}
        onConfirm={handleConfirmWithdraw}
        isProcessing={isProcessing}
        draftFileLength={draftFileData?.length ?? 0}
      />

      <TripWithdrawnSuccessDialog
        open={isTripWithdrawn}
        onClose={handleSuccessClose}
      />
    </>
  );
};

export default BasicTripAccordion;