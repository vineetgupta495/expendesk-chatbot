import React, {
  memo,
  useMemo,
  useEffect,
  useState,
  SyntheticEvent,
} from "react";
import { Box, Tabs, Tab } from "@mui/material";
import HotelConsolidationList from "./HotelConsolidationList/HotelConsolidationList";
import NonHotelConsolidationList from "./NonHotelConsolidationList";
import { VoucherHeaderDto } from "./HotelConsolidationList/HotelHeader";
import { HotelGroupDto } from "./HotelConsolidationList/HotelConsolidationList";
import { useTranslation } from "react-i18next";
import { buildDifferentVoucherMap } from "../../../../../components/utis/buildDifferentVoucherMap";
import { buildHotelDifferentVoucherMap } from "../../../../../components/utis/buildHotelDifferentVoucherMap";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import HotelOutlinedIcon from "@mui/icons-material/HotelOutlined";

interface TripContentProps {
  expanded: boolean;
  tripDto: any;
  selectedIdsMap: Record<string, number[]>;
  VoucherExpenseTableColumns: any[];
  onRowClick: (params: any) => void;
  onSelectionChange: (selectionModel: any) => void;
  onApprove: () => void;
  onReject: () => void;
  selecedData?: any;
  consolidatedList?: any[];
  fetchTrips?: () => void;
  onTabChange?: (tabKey: "hotel" | "nonhotel") => void;
  selectedTripDto?: any;
  onApproveNotification?: (payload: any) => void;
  onViewVoucher?: any;
  onBulkApprove: any;
  onBulkReject: any;
}

const TripContent = memo<TripContentProps>((props) => {
  const {
    expanded,
    tripDto,
    selectedIdsMap,
    VoucherExpenseTableColumns,
    onRowClick,
    onSelectionChange,
    onApprove,
    onReject,
    selecedData,
    fetchTrips,
    onTabChange,
    selectedTripDto,
    onApproveNotification,
    onViewVoucher,
    onBulkApprove,
    onBulkReject,
  } = props;

  const { t } = useTranslation();

  const activeTrip = selectedTripDto || tripDto;

  // ── Always fixed: 0 = General, 1 = Hotel ──
  const [tabIndex, setTabIndex] = useState(0);

  const hotelData: HotelGroupDto[] = useMemo(
    () => (activeTrip?.hotel || []) as HotelGroupDto[],
    [activeTrip?.hotel]
  );

  const nonHotelData = useMemo(
    () => (activeTrip?.nonhotel || []) as any[],
    [activeTrip?.nonhotel]
  );

  const hasGeneralData = Array.isArray(nonHotelData) && nonHotelData.length > 0;
  const hasHotelData = Array.isArray(hotelData) && hotelData.length > 0;
  const generalCount = nonHotelData?.length || 0;
  const hotelCount = hotelData?.length || 0;

  const differentVoucherMap = useMemo(
    () => buildDifferentVoucherMap(nonHotelData, false),
    [nonHotelData]
  );

  const hotelDifferentVoucherMap = useMemo(
    () => buildHotelDifferentVoucherMap(hotelData),
    [hotelData]
  );

  // ── Auto-select the first available tab when trip changes ──
  useEffect(() => {
    if (!hasGeneralData && hasHotelData) {
      setTabIndex(1);
    } else {
      setTabIndex(0);
    }
  }, [activeTrip]);

  // ── Notify parent which tab is active ──
  useEffect(() => {
    if (onTabChange) {
      onTabChange(tabIndex === 1 ? "hotel" : "nonhotel");
    }
  }, [tabIndex, onTabChange]);

  const handleTabChange = (_e: SyntheticEvent, v: number) => setTabIndex(v);

  const isHotelTab = tabIndex === 1;

  if (!expanded) return null;

  return (
    <Box
      sx={{
        maxHeight: expanded ? "3000px" : "0px",
        overflow: "hidden",
        transition: "max-height 0.15s ease-out, opacity 0.1s ease",
        opacity: expanded ? 1 : 0,
        transform: expanded ? "translateY(0)" : "translateY(-5px)",
        pointerEvents: expanded ? "auto" : "none",
      }}
    >
      {/* ── Tab bar — always shows both, disables whichever has no data ── */}
      <Tabs
        value={tabIndex}
        onChange={handleTabChange}
        TabIndicatorProps={{
          sx: { backgroundColor: "secondary.main", height: 3 },
        }}
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          "& .MuiTab-root": {
            textTransform: "none",
            fontWeight: 500,
            fontSize: "0.9rem",
            color: "primary.main",
            minHeight: 42,
          },
          "& .MuiTab-root.Mui-selected": {
            color: "secondary.main",
            fontWeight: 600,
          },
          "& .MuiTab-root .MuiSvgIcon-root": {
            color: "inherit",
          },
        }}
      >
        {/* index 0 — always General */}
        <Tab
          icon={<ReceiptLongOutlinedIcon fontSize="small" />}
          iconPosition="start"
          label={`General (${generalCount})`}
          disabled={!hasGeneralData}
        />

        {/* index 1 — always Hotel */}
        <Tab
          icon={<HotelOutlinedIcon fontSize="small" />}
          iconPosition="start"
          label={`Hotel (${hotelCount})`}
          disabled={!hasHotelData}
        />
      </Tabs>

      {/* ── Content ── */}
      {isHotelTab ? (
        <HotelConsolidationList
          data={hotelData}
          tripDto={tripDto}
          selectedIdsMap={selectedIdsMap}
          differentVoucherMap={hotelDifferentVoucherMap}
          VoucherExpenseTableColumns={VoucherExpenseTableColumns}
          onRowClick={onRowClick}
          onSelectionChange={onSelectionChange}
          onViewVoucher={onViewVoucher}
          onApprove={onApprove}
          onReject={onReject}
          selecedData={selecedData}
          displayedConsolidatedList={hotelData}
          fetchTrips={fetchTrips}
          onApproveNotification={(data) => {
            if (onApproveNotification) onApproveNotification(data);
          }}
          onRevertQuery={() => {
            if (onApproveNotification) onApproveNotification(null);
          }}
        />
      ) : (
        <NonHotelConsolidationList
          data={nonHotelData}
          hotelData={hotelData}
          selectedIdsMap={selectedIdsMap}
          VoucherExpenseTableColumns={VoucherExpenseTableColumns}
          onRowClick={onRowClick}
          onSelectionChange={onSelectionChange}
          onApprove={onApprove}
          onReject={onReject}
          selecedData={selecedData}
          displayedConsolidatedList={nonHotelData}
          fetchTrips={fetchTrips}
          differentVoucherMap={differentVoucherMap}
          onViewVoucher={onViewVoucher}
          onBulkApprove={onBulkApprove}
          onBulkReject={onBulkReject}
        />
      )}
    </Box>
  );
});

export default TripContent;