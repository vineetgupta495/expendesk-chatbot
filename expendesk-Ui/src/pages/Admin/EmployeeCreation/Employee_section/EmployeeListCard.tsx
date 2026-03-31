import React, { useMemo, useEffect, useRef, useState } from "react";
import {
  Box,
  Chip,
  Collapse,
  IconButton,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DataGridTable from "../../../../components/DataGridaTable/DataGridTable";
import { useEmployeeColumns } from "../useEmployeeColumns";
import PersonIcon from "@mui/icons-material/Person";
import { UtilityCard } from "../../../../components/utilityCard";
import { useTranslation } from "react-i18next";
import { BulkUploadRowResult, BulkUploadSummary } from "../../../../server/api/postBulkUpload";

interface DisplayEmployeeData {
  id: string | number;
  employee_id?: number;
  employee_name: string;
  employee_code: string;
  email_id: string;
  city_id: string;
  city_name?: string;
  grade_id: string;
  grade_name?: string;
  designation_id: string;
  designation_name?: string;
  department_id: string;
  department_name?: string;
  roles?: Array<{ role_id: number; role_name: string }>;
  role_ids?: (string | number)[];
  _index: number;
}

interface EmployeeListCardProps {
  employees:               DisplayEmployeeData[];
  onEdit:                  (index: number) => void;
  onAdd:                   () => void;
  bulkUploadEmployee:      () => void;
  downloadEmployeeTemplate:() => void;
  onDelete:                (index: number) => void;
  gradeOptions:            { label: string; value: string }[];
  designationOptions:      { label: string; value: string }[];
  departmentOptions:       { label: string; value: string }[];
  roleOption:              { label: string; value: string }[];
  cityOptions:             { label: string; value: string }[];
  // ── SSE upload progress ────────────────────────────────────────────────
  uploadRows:    BulkUploadRowResult[];
  uploadSummary: BulkUploadSummary | null;
  isUploading:   boolean;
}

const EmployeeListCard: React.FC<EmployeeListCardProps> = ({
  employees,
  onEdit,
  onAdd,
  bulkUploadEmployee,
  downloadEmployeeTemplate,
  onDelete,
  gradeOptions,
  designationOptions,
  departmentOptions,
  roleOption,
  cityOptions,
  uploadRows,
  uploadSummary,
  isUploading,
}) => {
  const { t } = useTranslation();

  // ── Filter state ──────────────────────────────────────────────────────────
  const [employeeSearch,    setEmployeeSearch]    = useState("");
  const [gradeSearch,       setGradeSearch]       = useState("");
  const [deptSearch,        setDeptSearch]        = useState("");
  const [designationSearch, setDesignationSearch] = useState("");

  // ── Progress panel dismissed state ───────────────────────────────────────
  const [panelDismissed, setPanelDismissed] = useState(false);

  // Reset dismissed state whenever a new upload starts
  useEffect(() => {
    if (isUploading) setPanelDismissed(false);
  }, [isUploading]);

  // ── New-row highlight state ───────────────────────────────────────────────
  const [latestBatchIds, setLatestBatchIds] = useState<Set<string | number>>(new Set());
  const [pinnedOrder,    setPinnedOrder]    = useState<(string | number)[]>([]);
  const prevIdsRef = useRef<Set<string | number>>(new Set());

  useEffect(() => {
    const currentIds = new Set(employees.map((e) => e.id));
    const addedIds   = [...currentIds].filter((id) => !prevIdsRef.current.has(id));
    if (addedIds.length > 0 && prevIdsRef.current.size > 0) {
      setLatestBatchIds(new Set(addedIds));
      setPinnedOrder((prev) => {
        const existingWithoutNew = prev.filter((id) => !addedIds.includes(id));
        return [...addedIds, ...existingWithoutNew];
      });
    }
    prevIdsRef.current = currentIds;
  }, [employees]);

  // ── Columns ───────────────────────────────────────────────────────────────
  const columns = useEmployeeColumns({
    onEdit, onDelete, gradeOptions, designationOptions,
    departmentOptions, roleOption, cityOptions, employees, t,
  });

  // ── Sort / filter / pin ───────────────────────────────────────────────────
  const sortedByDate = useMemo(() => {
    return [...employees].sort((a, b) => {
      const aTime = (a as any).created_on ? new Date((a as any).created_on).getTime() : 0;
      const bTime = (b as any).created_on ? new Date((b as any).created_on).getTime() : 0;
      return bTime - aTime;
    });
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const empQ    = employeeSearch.trim().toLowerCase();
    const gradeQ  = gradeSearch.trim().toLowerCase();
    const deptQ   = deptSearch.trim().toLowerCase();
    const designQ = designationSearch.trim().toLowerCase();

    return sortedByDate.filter((emp) => {
      const matchEmp         = empQ    ? emp.employee_name.toLowerCase().includes(empQ) || emp.employee_code.toLowerCase().includes(empQ) : true;
      const matchGrade       = gradeQ  ? (emp.grade_name       ?? "").toLowerCase().includes(gradeQ)  : true;
      const matchDept        = deptQ   ? (emp.department_name  ?? "").toLowerCase().includes(deptQ)   : true;
      const matchDesignation = designQ ? (emp.designation_name ?? "").toLowerCase().includes(designQ) : true;
      return matchEmp && matchGrade && matchDept && matchDesignation;
    });
  }, [sortedByDate, employeeSearch, gradeSearch, deptSearch, designationSearch]);

  const rows = useMemo(() => {
    const mapped = filteredEmployees.map((emp) => ({ ...emp, id: emp.id }));
    if (pinnedOrder.length === 0) {
      const anchor = mapped[mapped.length - 1];
      const rest   = mapped.slice(0, mapped.length - 1);
      return anchor ? [anchor, ...rest] : mapped;
    }
    const pinnedSet         = new Set(pinnedOrder);
    const pinnedRows        = pinnedOrder.map((id) => mapped.find((r) => r.id === id)).filter(Boolean) as typeof mapped;
    const unpinnedRows      = mapped.filter((r) => !pinnedSet.has(r.id));
    const anchor            = unpinnedRows[unpinnedRows.length - 1];
    const remainingUnpinned = unpinnedRows.slice(0, unpinnedRows.length - 1);
    return anchor ? [anchor, ...pinnedRows, ...remainingUnpinned] : [...pinnedRows, ...unpinnedRows];
  }, [filteredEmployees, pinnedOrder]);

  // ── Progress panel visibility ─────────────────────────────────────────────
  const showProgressPanel = !panelDismissed && (isUploading || uploadRows.length > 0);
  const successCount = uploadRows.filter((r) => r.success).length;
  const failCount    = uploadRows.filter((r) => !r.success).length;

  return (
    <Box>
      <style>{`
        @keyframes slideInGlow {
          0%   { transform: translateX(-100%); opacity: 0;   box-shadow: inset 4px 0 0 #3f7453; background-color: #eeffe7; }
          30%  { transform: translateX(0%);    opacity: 1;   box-shadow: inset 4px 0 0 #166534, 0 2px 16px ; background-color: #eeffe7; }
          100% { transform: translateX(0%);    opacity: 1;   box-shadow: inset 4px 0 0 #166534; background-color: #eeffe7; }
        }
        .new-row-latest { animation: slideInGlow 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; overflow: hidden; }
        .new-row-latest .MuiDataGrid-cell:first-child::before { content: "NEW"; display: inline-flex; align-items: center; background: #166534; color: #fff; font-size: 9px; font-weight: 700; letter-spacing: 0.5px; padding: 1px 5px; border-radius: 4px; margin-right: 6px; vertical-align: middle; line-height: 1.6; }
        .new-row-latest .MuiDataGrid-cell { border-bottom: 1px solid rgba(245,158,11,0.15) !important; }
        .new-row-latest:hover { background-color: #d3f5c6 !important; }
        .new-row-pinned .MuiDataGrid-cell:first-child::before { content: "•"; color: #94a3b8; font-size: 14px; font-weight: 700; margin-right: 6px; vertical-align: middle; }
        .new-row-pinned { box-shadow: inset 3px 0 0 #cbd5e1; }
        .new-row-pinned:hover { background-color: #f8fafc !important; }
      `}</style>

      <UtilityCard
        items={employees}
        onAdd={onAdd}
        onBulkUpload={bulkUploadEmployee}
        onDownloadTemplate={downloadEmployeeTemplate}
        buttonLabel={t("employeeCreation.addEmployee")}
        emptyMessage={t("employeeCreation.emptyMessage")}
        EmptyIcon={PersonIcon}
        isUploading={isUploading}
        employeeFilter={{
          value:       employeeSearch,
          onChange:    setEmployeeSearch,
          placeholder: "Search employee…",
        }}
        gradeFilter={{
          value:       gradeSearch,
          onChange:    setGradeSearch,
          placeholder: "Search grade…",
        }}
        departmentFilter={{
          value:       deptSearch,
          onChange:    setDeptSearch,
          placeholder: "Search department…",
        }}
        designationFilter={{
          value:       designationSearch,
          onChange:    setDesignationSearch,
          placeholder: "Search designation…",
        }}
        renderItem={() => (
          <DataGridTable
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            pageSize={5}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            getRowClassName={(params) => {
              if (latestBatchIds.has(params.id)) return "new-row-latest";
              if (new Set(pinnedOrder).has(params.id)) return "new-row-pinned";
              return "";
            }}
            sx={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f1f5f9", fontWeight: "bold", fontSize: "0.9rem", color: "#004d61", borderBottom: "1px solid #ddd" },
              "& .MuiDataGrid-cell": { fontSize: "0.85rem", color: "#333", borderBottom: "1px solid #f0f0f0" },
              "& .MuiDataGrid-row": { "&:hover": { backgroundColor: "#f9fafb" } },
              "& .MuiDataGrid-footerContainer": { borderTop: "1px solid #ddd", backgroundColor: "#fafafa", fontSize: "0.8rem" },
              "& .MuiTablePagination-root": { fontSize: "0.8rem" },
            }}
          />
        )}
      />

      {/* ── SSE Upload Progress Panel ─────────────────────────────────────── */}
      <Collapse in={showProgressPanel} unmountOnExit>
        <Paper
          elevation={2}
          sx={{ mt: 3, p: 2, borderRadius: 2, border: "1px solid #e2e8f0" }}
        >
          {/* Header row */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5, flexWrap: "wrap" }}>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary" sx={{ flex: 1 }}>
              {isUploading ? "⏳ Uploading employees…" : "Upload Complete"}
            </Typography>
            <Chip label={`✅ ${successCount} created`} color="success" size="small" />
            {failCount > 0 && (
              <Chip label={`❌ ${failCount} failed`} color="error" size="small" />
            )}
            {isUploading && (
              <Typography variant="caption" color="text.secondary">
                {uploadRows.length} row{uploadRows.length !== 1 ? "s" : ""} processed
              </Typography>
            )}

            {/* ── Close button — disabled while upload is in progress ── */}
            <IconButton
              size="small"
              onClick={() => setPanelDismissed(true)}
              disabled={isUploading}
              title={isUploading ? "Please wait for upload to finish" : "Close"}
              sx={{
                color: "text.secondary",
                "&:hover": { backgroundColor: "#f1f5f9", color: "text.primary" },
                "&.Mui-disabled": { opacity: 0.35 },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Indeterminate progress bar while uploading */}
          {isUploading && (
            <LinearProgress sx={{ mb: 1.5, borderRadius: 1 }} />
          )}

          {/* Summary banner after completion */}
          {uploadSummary && !isUploading && (
            <Box
              sx={{
                mb: 1.5, px: 2, py: 1, borderRadius: 1,
                backgroundColor: uploadSummary.failCount > 0 ? "#fff3cd" : "#d4edda",
                color:           uploadSummary.failCount > 0 ? "#856404" : "#155724",
                fontWeight: 600, fontSize: "0.875rem",
              }}
            >
              {uploadSummary.message}
            </Box>
          )}

          {/* Live row-by-row results table */}
          {uploadRows.length > 0 && (
            <TableContainer sx={{ maxHeight: 320, borderRadius: 1, border: "1px solid #e2e8f0" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={{ "& th": { backgroundColor: "#f1f5f9", fontWeight: 700, fontSize: "0.78rem", color: "#004d61" } }}>
                    <TableCell>Row</TableCell>
                    <TableCell>Employee Code</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Message</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {uploadRows.map((row, i) => (
                    <TableRow
                      key={i}
                      sx={{
                        backgroundColor: row.success ? "#f0fdf4" : "#fff5f5",
                        "&:hover": { backgroundColor: row.success ? "#dcfce7" : "#fee2e2" },
                        animation: "fadeIn 0.3s ease-in",
                        "@keyframes fadeIn": { from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "translateY(0)" } },
                      }}
                    >
                      <TableCell sx={{ fontSize: "0.8rem" }}>{row.rowNumber}</TableCell>
                      <TableCell sx={{ fontSize: "0.8rem", fontWeight: 500 }}>{row.employeeCode ?? "—"}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.success ? "Created" : "Failed"}
                          color={row.success ? "success" : "error"}
                          size="small"
                          sx={{ fontSize: "0.7rem", height: 20 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.8rem", color: row.success ? "#166534" : "#991b1b" }}>
                        {row.message}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Collapse>
    </Box>
  );
};

export default EmployeeListCard;