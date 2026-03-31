import React from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import CustomDropdown from '../../../components/InputFields/SelectDropDownField';
import { WorkflowStep, DesignationEmployeeMap } from './hooks/Usebulkworkflow';

interface ApproverSelectionProps {
  workflowSteps: WorkflowStep[];
  designationEmployeeMap: DesignationEmployeeMap[];
  selectedApprovers: Record<number, number | ''>;
  selectedEscalationApprovers: Record<number, number | ''>;
  loadingApprovers: boolean;
  loadingEscalation: boolean;
  getEmployeeOptionsForDesignation: (designationId: number) => { label: string; value: number }[];
  getEscalationEmployeeOptions: (backupRoleId: number) => { label: string; value: number }[];
  onApproverChange: (designationId: number, e: React.ChangeEvent<HTMLInputElement>) => void;
  onEscalationApproverChange: (stepId: number, e: React.ChangeEvent<HTMLInputElement>) => void; // 👈 stepId
}

const ROW_LABEL_WIDTH = 90;
const COL_WIDTH = 210;

const ApproverSelection = ({
  workflowSteps,
  designationEmployeeMap,
  selectedApprovers,
  selectedEscalationApprovers,
  loadingApprovers,
  loadingEscalation,
  getEmployeeOptionsForDesignation,
  getEscalationEmployeeOptions,
  onApproverChange,
  onEscalationApproverChange,
}: ApproverSelectionProps) => {

  if (loadingApprovers || loadingEscalation) {
    return (
      <Typography fontSize="0.85rem" color="text.secondary" sx={{ mb: 2 }}>
        Loading approvers...
      </Typography>
    );
  }

  if (!workflowSteps.length || !designationEmployeeMap.length) return null;

  const sortedSteps = [...workflowSteps].sort((a, b) => a.step_sequence - b.step_sequence);
  const hasAnyEscalation = sortedSteps.some((s) => s.backup_workflow_role_id);

  return (
    <Box
      sx={{
        mb: 1,
        borderRadius: '10px',
        backgroundColor: '#f8fbfc',
        border: '1px solid #d0e4ea',
        overflow: 'hidden',
      }}
    >
      {/* ── Column headers ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#e8f4f8',
          borderBottom: '1px solid #d0e4ea',
          px: 1.5,
          py: 0.8,
        }}
      >
        <Typography
          fontSize="0.75rem"
          fontWeight={700}
          color="#004d61"
          sx={{ width: ROW_LABEL_WIDTH, flexShrink: 0 }}
        >
          Select Approvers
        </Typography>

        {sortedSteps.map((step) => (
          <Box
            key={step.step_id}
            sx={{ width: COL_WIDTH, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0.5, px: 1 }}
          >
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: '#004d61',
                color: '#fff',
                fontSize: '0.58rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {step.step_sequence}
            </Box>
            <Typography fontSize="0.72rem" fontWeight={700} color="#004d61" noWrap>
              {step.workflow_role_name ?? step.step_name}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* ── Row 1: Primary ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 1.5,
          py: 1,
          borderBottom: hasAnyEscalation ? '1px dashed #ffb74d' : 'none',
          backgroundColor: '#fff',
        }}
      >
        <Box sx={{ width: ROW_LABEL_WIDTH, flexShrink: 0 }}>
          <Typography fontSize="0.68rem" fontWeight={600} color="#004d61">
            Primary
          </Typography>
          <Typography fontSize="0.6rem" color="#78909c">
            Approver
          </Typography>
        </Box>

        {sortedSteps.map((step) => {
          const primaryOptions = getEmployeeOptionsForDesignation(step.workflow_role_id);

          return (
            <Box key={step.step_id} sx={{ width: COL_WIDTH, flexShrink: 0, px: 1 }}>
              <CustomDropdown
                label="Select"
                name={`approver_${step.workflow_role_id}`}
                inputPadding="7px"
                value={selectedApprovers[step.workflow_role_id] ?? ''}
                options={primaryOptions}
                onChange={(e) => onApproverChange(step.workflow_role_id, e)}
                required
                validateOnTouch
              />
            </Box>
          );
        })}
      </Box>

      {/* ── Row 2: Escalation ── */}
      {hasAnyEscalation && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 1.5,
            py: 1,
            backgroundColor: '#fffdf7',
          }}
        >
          <Box sx={{ width: ROW_LABEL_WIDTH, flexShrink: 0 }}>
            <Typography fontSize="0.68rem" fontWeight={600} color="#b36b00">
              Escalation
            </Typography>
            <Typography fontSize="0.6rem" color="#78909c">
              Approver
            </Typography>
          </Box>

          {sortedSteps.map((step) => {
            const thisStepPrimary = Number(selectedApprovers[step.workflow_role_id]);

            const escalationOptions = step.backup_workflow_role_id
              ? getEscalationEmployeeOptions(step.backup_workflow_role_id).filter(
                  (opt) =>
                    !thisStepPrimary ||
                    isNaN(thisStepPrimary) ||
                    Number(opt.value) !== thisStepPrimary
                )
              : [];

            return (
              <Box key={step.step_id} sx={{ width: COL_WIDTH, flexShrink: 0, px: 1 }}>
                {step.backup_workflow_role_id ? (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography fontSize="0.62rem" color="#b36b00" fontWeight={600} noWrap>
                        ↑ {step.backup_workflow_role_name}
                      </Typography>
                      <Tooltip
                        title={`Escalates to ${step.backup_workflow_role_name} after ${step.escalation_days} day${step.escalation_days !== 1 ? 's' : ''} of inactivity`}
                        arrow
                        placement="top"
                      >
                        <Box
                          sx={{
                            px: 0.8,
                            py: 0.1,
                            borderRadius: '4px',
                            backgroundColor: '#fff3e0',
                            border: '1px solid #ffb74d',
                            cursor: 'default',
                            transition: 'background-color 0.2s, border-color 0.2s',
                            '&:hover': { backgroundColor: '#ffe0b2', borderColor: '#e65100' },
                          }}
                        >
                          <Typography fontSize="0.58rem" color="#e65100" fontWeight={500}>
                            ⏱ {step.escalation_days}d
                          </Typography>
                        </Box>
                      </Tooltip>
                    </Box>
                    <CustomDropdown
                      label="Select"
                      name={`escalation_${step.step_id}`}                           
                      inputPadding="7px"
                      value={selectedEscalationApprovers[step.step_id] ?? ''}       
                      options={escalationOptions}
                      onChange={(e) => onEscalationApproverChange(step.step_id, e)} 
                      validateOnTouch
                    />
                  </>
                ) : (
                  <Typography fontSize="0.62rem" color="#bdbdbd" sx={{ textAlign: 'center', pt: 1 }}>
                    —
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default ApproverSelection;