import React from "react";
import { useTranslation } from "react-i18next";
import CustomDropdown from "../components/InputFields/SelectDropDownField";
import { languageOptions } from "./languageoptions";
import { Box } from "@mui/material";

/**
 * Normalize i18n language to match dropdown values
 * en / en-US → en-GB
 */
const normalizeLanguage = (lang: string) => {
  if (!lang) return "en-GB";
  if (lang.startsWith("en")) return "en-GB";
  return lang;
};

const LanguageSelector: React.FC = () => {
  const { i18n } = useTranslation();

  const [language, setLanguage] = React.useState(
    normalizeLanguage(i18n.language)
  );

  const handleChangeLanguage = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const newLang = e.target.value;

    setLanguage(newLang);
    i18n.changeLanguage(newLang);

    window.dispatchEvent(
      new CustomEvent("languageChanged", {
        detail: {
          newLanguage: newLang,
          previousLanguage: language,
        },
      })
    );
  };

  const mappedOptions = languageOptions.map((lang) => ({
    label: lang.label,
    value: lang.value,
  }));

  return (
    <Box
      sx={{
        width: 150,
        borderRadius: 1,
        display: "inline-block",
      }}
    >
      <CustomDropdown
        label="Language"
        name="language"
        value={language}
        options={mappedOptions}
        onChange={handleChangeLanguage}
        fullWidth
      />
    </Box>
  );
};

export default LanguageSelector;
