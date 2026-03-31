import React from "react";
import { Grid, Box, IconButton, Typography } from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import CustomDropdown from "../../../components/InputFields/SelectDropDownField";
import { useTranslation } from "react-i18next";

interface OptionType {
    label: string;
    value: string;
}

interface CategoryRowProps {
    index: number;
    category: string;
    value: string;
    categoryOptions: OptionType[];
    valueOptions: Record<string, OptionType[]>;
    formDataCategories: { category: string; value: string }[];
    handleCategoryChange: (index: number, field: "category" | "value", value: string) => void;
    addCategoryRow: (index: number) => void;
    removeCategoryRow: (index: number) => void;
}

const CategoryRow: React.FC<CategoryRowProps> = ({
    index,
    category,
    value,
    categoryOptions,
    valueOptions,
    formDataCategories,
    handleCategoryChange,
    addCategoryRow,
    removeCategoryRow,
}) => {
    const { t } = useTranslation()

    return (
        <Grid item xs={12} key={index}>
            <Box
                sx={{
                    p: 2,
                    borderRadius: 2,
                    background: index === 0
                        ? 'linear-gradient(135deg, #1976d220, #42a5f510)'
                        : 'linear-gradient(135deg, #1976d220, #42a5f510)',
                    transition: '0.3s',
                    '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 3,
                    },
                }}
            >
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs="auto">
                        <Box
                            sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                background: index === 0
                                    ? 'linear-gradient(135deg, #1976d2, #42a5f5)'
                                    : 'linear-gradient(135deg, #1976d2, #42a5f5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                flexShrink: 0,
                            }}
                        >
                            {index + 1}
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={4}>
                        <CustomDropdown
                            label={`${t("common.category")} ${index + 1}`}
                            name={`category-${index}`}
                            value={category}
                            onChange={(e) => handleCategoryChange(index, "category", e.target.value)}
                            options={categoryOptions.filter((cat) =>
                                !formDataCategories.some(
                                    (selected, i) =>
                                        i !== index &&
                                        selected.category === cat.value &&
                                        selected.value === "-1"
                                )
                            )}
                            inputPadding="10.5px"
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={12} sm={4}>
                        <CustomDropdown
                            label={t("common.Value")}
                            name={`value-${index}`}
                            value={value}
                            onChange={(e) => handleCategoryChange(index, "value", e.target.value)}
                            options={[
                                ...(formDataCategories.some(
                                    (selected, i) =>
                                        i !== index &&
                                        selected.category === category &&
                                        selected.value !== "-1"
                                )
                                    ? []
                                    : [{ label: "All", value: "-1" }]
                                ),
                                ...(valueOptions[category] || []).filter(
                                    (val) =>
                                        !formDataCategories.some(
                                            (selected, i) =>
                                                i !== index &&
                                                selected.category === category &&
                                                selected.value === val.value
                                        )
                                ),
                            ]}
                            inputPadding="10.5px"
                            fullWidth
                            disabled={!category}
                        />
                    </Grid>

                    <Grid item xs={12} sm={3}>
                        <Box sx={{
                            display: 'flex',
                            gap: 0.5,
                            justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                            alignItems: 'center',
                            mt: { xs: 1, sm: 0 }
                        }}>
                            {index === formDataCategories.length - 1 && (
                                <IconButton
                                    size="small"
                                    onClick={() => addCategoryRow(index)}
                                    sx={{
                                        backgroundColor: '#1976d2',
                                        color: '#fff',
                                        width: 32,
                                        height: 32,
                                        '&:hover': {
                                            backgroundColor: '#1565c0',
                                            transform: 'translateY(-2px)',
                                        },
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    <Add fontSize="small" />
                                </IconButton>
                            )}

                            {formDataCategories.length > 1 && index >= 0 && (
                                <IconButton
                                    size="small"
                                    onClick={() => removeCategoryRow(index)}
                                    sx={{
                                        backgroundColor: '#d32f2f',
                                        color: '#fff',
                                        width: 32,
                                        height: 32,
                                        '&:hover': {
                                            backgroundColor: '#c62828',
                                            transform: 'translateY(-2px)',
                                        },
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    <Delete fontSize="small" />
                                </IconButton>
                            )}
                        </Box>
                    </Grid>
                </Grid>

                {category && !value && (
                    <Box sx={{ mt: 1.5, ml: 4 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                color: '#f57c00',
                                fontSize: '0.75rem',
                                fontStyle: 'italic'
                            }}
                        >
                            Please select a value for this category
                        </Typography>
                    </Box>
                )}
            </Box>
        </Grid>
    );
};

export default CategoryRow;