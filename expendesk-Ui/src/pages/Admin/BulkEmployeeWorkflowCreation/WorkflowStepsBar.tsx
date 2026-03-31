import React from 'react';
import { Box, Typography } from '@mui/material';
import CustomDropdown from '../../../components/InputFields/SelectDropDownField';
import { WorkflowStep } from './hooks/Usebulkworkflow';
import LoadingBackdrop from '../../../components/Loader/Loader';

interface WorkflowStepsBarProps {
    workflowOptions: { label: string; value: number }[];
    selectedWorkflow: number | '';
    workflowSteps: WorkflowStep[];
    loadingSteps: boolean;
    onWorkflowChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const WorkflowStepsBar = ({
    workflowOptions,
    selectedWorkflow,
    workflowSteps,
    loadingSteps,
    onWorkflowChange,
}: WorkflowStepsBarProps) => {

    const hasAnyEscalation = workflowSteps.some((s) => s.backup_workflow_role_id);
    const sortedSteps = [...workflowSteps].sort((a, b) => a.step_sequence - b.step_sequence);

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 1, flexWrap: 'wrap' }}>

            {/* Workflow Dropdown */}
            <Box sx={{ width: 260, flexShrink: 0 }}>
                <CustomDropdown
                    label="Select Workflow"
                    name="workflow"
                    inputPadding="10px"
                    value={selectedWorkflow}
                    options={workflowOptions}
                    onChange={onWorkflowChange}
                    required
                    validateOnTouch
                />
            </Box>

            {/* Vertical divider */}
            {!loadingSteps && workflowSteps.length > 0 && (
                <Box sx={{ width: '1px', height: 36, backgroundColor: '#d0e4ea', flexShrink: 0 }} />
            )}

            <LoadingBackdrop open={loadingSteps} />

            {/* Steps chain */}
            {!loadingSteps && workflowSteps.length > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>

                    {/* Left-side labels */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4 }}>
                        <Typography
                            fontWeight={600}
                            fontSize="0.75rem"
                            color="#004d61"
                            sx={{ whiteSpace: 'nowrap', lineHeight: '22px' }}
                        >
                            Workflow Steps :
                        </Typography>
                        {hasAnyEscalation && (
                            <Typography
                                fontWeight={600}
                                fontSize="0.68rem"
                                color="#b36b00"
                                sx={{ whiteSpace: 'nowrap', lineHeight: '20px' }}
                            >
                                Escalation Steps :
                            </Typography>
                        )}
                    </Box>

                    {/* Step pills */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.4 }}>
                        {sortedSteps.map((step, index) => (
                            <React.Fragment key={step.step_id}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>

                                    {/* Main step pill */}
                                    <Box
                                        sx={{
                                            px: 1.2,
                                            py: 0.3,
                                            borderRadius: '20px',
                                            backgroundColor: '#e8f4f8',
                                            border: '1.5px solid #004d61',
                                            fontSize: '0.7rem',
                                            color: '#004d61',
                                            fontWeight: 600,
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {step.workflow_role_name ?? step.step_name}
                                    </Box>

                                    {/* Escalation pill or invisible placeholder */}
                                    {hasAnyEscalation && (
                                        step.backup_workflow_role_id ? (
                                            <Box
                                                sx={{
                                                    px: 1,
                                                    py: 0.2,
                                                    borderRadius: '20px',
                                                    backgroundColor: '#fff8e1',
                                                    border: '1px dashed #e6a817',
                                                    fontSize: '0.63rem',
                                                    color: '#b36b00',
                                                    fontWeight: 500,
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                ↑ {step.backup_workflow_role_name}
                                            </Box>
                                        ) : (
                                            <Box sx={{ py: 0.2, px: 1, fontSize: '0.63rem', visibility: 'hidden' }}>
                                                placeholder
                                            </Box>
                                        )
                                    )}

                                </Box>

                                {/* Arrow(s) between steps */}
                                {index < sortedSteps.length - 1 && (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
                                        <Typography sx={{ color: '#004d61', fontWeight: 'bold', mt: 0.2, fontSize: '0.85rem' }}>
                                            →
                                        </Typography>
                                        {hasAnyEscalation && (
                                            <Typography sx={{ color: '#e6a817', fontWeight: 'bold', fontSize: '0.75rem' }}>
                                                →
                                            </Typography>
                                        )}
                                    </Box>
                                )}
                            </React.Fragment>
                        ))}
                    </Box>

                </Box>
            )}
        </Box>
    );
};

export default WorkflowStepsBar;