import React, { useState, useEffect } from 'react';
import { GetExpenseType } from '../../server/api/getExpenseType';
import CustomDropdown from '../InputFields/SelectDropDownField';
import { VoucherExtractedData } from '../../intefaces/InvoiceTypeInterface';

interface DefaultTypeProps {
  data: VoucherExtractedData;
  onTypeChange: (voucherId: number, newType: string) => void;
}

const DefaultType: React.FC<DefaultTypeProps> = ({ data, onTypeChange }) => {
    const [invoiceTypes, setInvoiceTypes] = useState<any[]>([]);

    const fetchExpenseType = async () => {
        const response = await GetExpenseType();
        setInvoiceTypes(response.data);
    };
     
    useEffect(() => {
        fetchExpenseType();
    }, []);

    const handleTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newType = e.target.value.toLowerCase();
        onTypeChange(data.voucher_id, newType);
    };

    return (
        <CustomDropdown
            label="Invoice Type"
            name="invoice_type"
            value={data.invoice_type || ''}
            options={invoiceTypes.map(type => ({ 
                label: type.expense_type, 
                value: type.expense_type.toLowerCase() 
            }))}
            onChange={handleTypeChange}
            required
            inputPadding="10.5px"
        />
    );
}

export default DefaultType;