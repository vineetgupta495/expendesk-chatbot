import React from 'react';
import { Chip } from '@mui/material';

interface VoucherStatusChipProps {
    status: string;
    size?: 'small' | 'medium';
}

const VoucherStatusChip: React.FC<VoucherStatusChipProps> = ({ status, size = 'small' }) => {
    const getChipStyles = (status: string) => {
        switch (status) {
            case 'Approved':
                return {
                    backgroundColor: '#e6f4ea',
                    color: '#2e7d32',
                };
            case 'Rejected':
                return {
                    backgroundColor: '#fceeee',
                    color: '#d32f2f',
                };
            case 'Submitted':
                return {
                    backgroundColor: '#fff8e1',
                    color: '#f57c00',
                };
            case 'Pending':
                return {
                    backgroundColor: '#fff8e1',
                    color: '#f57c00',
                };
            case 'Query':
                return {
                    backgroundColor: '#e3f2fd',
                    color: '#0288d1',
                };
            case 'In Process':
                return {
                    backgroundColor: '#f3e5f5',
                    color: '#7b1fa2',
                };
            case 'Partially Approved':
                return {
                    backgroundColor: '#e0f7fa',
                    color: '#00796b',          
                };

            default:
                return {
                    backgroundColor: '#f0f0f0',
                    color: '#333',
                };
        }
    };

    return (
        <Chip
            label={status}
            size={size}
            sx={{
                ...getChipStyles(status),
                fontWeight: 500,
                borderRadius: 1,
                px: 1,               
                height: 24,          
                lineHeight: '20px',  
                fontSize: '0.75rem', 
                minWidth: 'fit-content'
            }}
        />
    );
};

export default VoucherStatusChip;
