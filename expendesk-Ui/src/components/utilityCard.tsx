import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  useTheme,
  TextField,
  InputAdornment,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { Download, UploadFile } from "@mui/icons-material";
import SearchIcon from "@mui/icons-material/Search";

interface FilterConfig {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

interface BlankComponentProps<T> {
  items: T[];
  onAdd: () => void;
  buttonLabel?: string;
  emptyMessage?: string;
  EmptyIcon?: React.ElementType | null;
  renderItem?: () => React.ReactNode;
  renderIndividualItems?: boolean;
  onBulkUpload?: () => void;
  bulkButtonLabel?: string;
  onDownloadTemplate?: () => void;
  templateButtonLabel?: string;
  // ── NEW: disables the bulk upload button while an SSE upload is in progress
  isUploading?: boolean;
  // Filter props
  employeeFilter?:    FilterConfig;
  gradeFilter?:       FilterConfig;
  departmentFilter?:  FilterConfig;
  designationFilter?: FilterConfig;
}

export function UtilityCard<T>({
  items,
  onAdd,
  onBulkUpload,
  onDownloadTemplate,
  buttonLabel         = "Add Item",
  bulkButtonLabel     = "Bulk Upload",
  templateButtonLabel = "Download Template",
  emptyMessage        = "No items added yet",
  EmptyIcon           = AssignmentIcon,
  renderItem,
  renderIndividualItems = false,
  isUploading           = false,
  employeeFilter,
  gradeFilter,
  departmentFilter,
  designationFilter,
}: BlankComponentProps<T>) {
  const theme      = useTheme();
  const hasFilters = employeeFilter || gradeFilter || departmentFilter || designationFilter;

  return (
    <>
      {/* ── Action Buttons ── */}
      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onAdd}
          sx={{
            px: 3, py: 1.2, borderRadius: "12px",
            backgroundColor: theme.palette.primary.main,
            boxShadow: `0 6px 16px ${theme.palette.primary.main}55`,
            fontWeight: 600, textTransform: "none",
            "&:hover": { backgroundColor: theme.palette.primary.dark, boxShadow: `0 8px 20px ${theme.palette.primary.main}66` },
          }}
        >
          {buttonLabel}
        </Button>

        {onBulkUpload && (
          <Button
            variant="outlined"
            startIcon={
              isUploading
                ? <CircularProgress size={16} color="inherit" />
                : <UploadFile />
            }
            onClick={onBulkUpload}
            disabled={isUploading}
            sx={{
              px: 3, py: 1.2, borderRadius: "12px",
              fontWeight: 600, textTransform: "none",
              ...(isUploading && { opacity: 0.7 }),
            }}
          >
            {isUploading ? "Uploading…" : bulkButtonLabel}
          </Button>
        )}

        {onDownloadTemplate && (
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={onDownloadTemplate}
            sx={{ px: 3, py: 1.2, borderRadius: "12px", fontWeight: 600, textTransform: "none" }}
          >
            {templateButtonLabel}
          </Button>
        )}
      </Box>

      {/* ── Filter Row ── */}
      {hasFilters && (
        <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center" }}>
          {employeeFilter && (
            <TextField
              size="small"
              value={employeeFilter.value}
              onChange={(e) => employeeFilter.onChange(e.target.value)}
              placeholder={employeeFilter.placeholder ?? "Search employee…"}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: "text.secondary" }} /></InputAdornment> }}
              sx={{ minWidth: 200, borderRadius: "10px" }}
            />
          )}
          {gradeFilter && (
            <TextField
              size="small"
              value={gradeFilter.value}
              onChange={(e) => gradeFilter.onChange(e.target.value)}
              placeholder={gradeFilter.placeholder ?? "Search grade…"}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: "text.secondary" }} /></InputAdornment> }}
              sx={{ minWidth: 180, borderRadius: "10px" }}
            />
          )}
          {departmentFilter && (
            <TextField
              size="small"
              value={departmentFilter.value}
              onChange={(e) => departmentFilter.onChange(e.target.value)}
              placeholder={departmentFilter.placeholder ?? "Search department…"}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: "text.secondary" }} /></InputAdornment> }}
              sx={{ minWidth: 200, borderRadius: "10px" }}
            />
          )}
          {designationFilter && (
            <TextField
              size="small"
              value={designationFilter.value}
              onChange={(e) => designationFilter.onChange(e.target.value)}
              placeholder={designationFilter.placeholder ?? "Search designation…"}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: "text.secondary" }} /></InputAdornment> }}
              sx={{ minWidth: 200, borderRadius: "10px" }}
            />
          )}
        </Box>
      )}

      {/* ── Content ── */}
      {items.length === 0 ? (
        <Card sx={{ p: 4, borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", minHeight: 150, bgcolor: "background.paper" }}>
          {EmptyIcon && <EmptyIcon sx={{ fontSize: 48, color: theme.palette.text.secondary, mb: 1 }} />}
          <CardContent sx={{ textAlign: "center", p: 0 }}>
            <Typography variant="h6" color="text.secondary">{emptyMessage}</Typography>
          </CardContent>
        </Card>
      ) : renderIndividualItems ? (
        items.map((item, index) =>
          renderItem
            ? <div key={index}>{renderItem()}</div>
            : <div key={index}>{String(item)}</div>
        )
      ) : renderItem ? (
        renderItem()
      ) : (
        items.map((item, index) => <div key={index}>{String(item)}</div>)
      )}
    </>
  );
}