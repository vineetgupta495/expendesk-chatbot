import React, { useMemo } from 'react';
import ExpenseHeader from './ExpenseHeader';
import ExpenseTable from './ExpenseTable';
import { EligibilityItem } from '../../../../intefaces/EligibilityItem';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { InvoiceFIlter } from '../../../../intefaces/InvoiceDateCategoryFilterInterface';

type ExpenseHeaderAndTableProps = {
    data: EligibilityItem[];
    selectedDate: string;
    selectedCategory: string;
    onVoucherClick: (vouchers: VoucherExtractedData[]) => void;
    onLiquorVoucherClick: (liquorVouchers: VoucherExtractedData[]) => void;
    onDuplicateVoucherClick: (duplicateVouchers: VoucherExtractedData[]) => void;
    onFilterCriteriaChange: (criteria: InvoiceFIlter) => void;
    onDataUpdate: (updatedData: EligibilityItem[]) => void;
    source: 'submit' | 'self' | null;
    onEligibilityCheckResponse: (response: any, source: 'submit' | 'self') => void;
  onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void;

};

const ExpenseHeaderAndTable: React.FC<ExpenseHeaderAndTableProps> = ({
    data,
    selectedDate,
    selectedCategory,
    onVoucherClick,
    onLiquorVoucherClick,
    onDuplicateVoucherClick,
    onFilterCriteriaChange,
    onDataUpdate,
    source,
    onEligibilityCheckResponse,
    onDraftSaved
}) => {
    const filteredData = useMemo(() => {
        if (!data || data.length === 0) return [];
        return data.filter((e) => {
            const dateMatch = selectedDate === 'all' || e.consolidation_date === selectedDate;
            const categoryMatch = selectedCategory === 'all' || e.category === selectedCategory;
            return dateMatch && categoryMatch;
        });
    }, [data, selectedDate, selectedCategory]);

    return (
        <>
            <ExpenseHeader data={filteredData} />
            <ExpenseTable data={filteredData}
                onVoucherClick={onVoucherClick}
                onLiquorVoucherClick={onLiquorVoucherClick}
                onDuplicateVoucherClick={onDuplicateVoucherClick}
                onFilterCriteriaChange={onFilterCriteriaChange}
                onDataUpdate={onDataUpdate}
                source={source}
                onEligibilityCheckResponse={onEligibilityCheckResponse}
                onDraftSaved={onDraftSaved}
            />
        </>
    );
};

export default ExpenseHeaderAndTable;