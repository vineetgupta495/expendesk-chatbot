import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Grid,
  Button,
  Paper,
  Divider,
  IconButton,
  Tooltip,
  Autocomplete,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GetCityCode } from "../../server/api/getAllCity";
import { GetStateCode } from "../../server/api/getAllState";
import { GetCountryCode } from "../../server/api/getAllCountry";
import CustomDropdown from "../../components/InputFields/SelectDropDownField";
import { PostRegistrationRequest } from "../../server/api/postRegistrationRequest";
import CustomAlert from "../../components/Alert/CustomAlert";
import TrialSuccessModal from "../../components/Dialog/TrialSuccessModal";

interface OptionType {
  label: string;
  value: string | number;
}

interface RegisterScreenProps {
  mode?: "register" | "trial";
}
const RegisterScreen: React.FC<RegisterScreenProps> = ({
  mode = "register",
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [cities, setCities] = useState<OptionType[]>([]);
  const [states, setStates] = useState<OptionType[]>([]);
  const [countries, setCountries] = useState<OptionType[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isNewCity, setIsNewCity] = useState(false);

  const [cityList, setCityList] = useState<any[]>([]);
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const isValidPhone = (phone: string) => /^[6-9]\d{9}$/.test(phone); // Indian 10-digit mobile
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error",
    message: "",
  });

  const [formData, setFormData] = useState({
    companyName: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    country: "",
    phoneNumber: "",
    contactPersonName: "",
    contactPersonEmail: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const cityResponse = await GetCityCode();
        const cityData = cityResponse.data;

        setCityList(cityData);

        setCities(
          cityData.map((c: any) => ({
            label: c.city_name,
            value: c.city_id,
          })),
        );

        const stateResponse = await GetStateCode();

        const stateData = stateResponse.data;

        setStates(
          stateData.map((s: any) => ({ label: s.state, value: s.state_id })),
        );

        const countryResponse = await GetCountryCode();

        const countryData = countryResponse.data;

        setCountries(
          countryData.map((co: any) => ({
            label: co.country_name,
            value: co.country_id,
          })),
        );
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
      }
    };

    fetchData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    if (name === "city") {
      const selectedCity = cityList.find((c) => c.city_id === value);

      if (selectedCity) {
        setFormData((prev) => ({
          ...prev,
          city: value,
          state: selectedCity.state_id,
          country: selectedCity.country_id,
        }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    setSubmitted(true);

    if (
      !formData.companyName ||
      !formData.email ||
      !isValidEmail(formData.email) ||
      !formData.city ||
      !formData.state ||
      !formData.country ||
      !formData.contactPersonName ||
      !formData.contactPersonEmail ||
      !isValidEmail(formData.contactPersonEmail) ||
      !formData.phoneNumber ||
      !isValidPhone(formData.phoneNumber)
    ) {
      setAlert({
        open: true,
        type: "error",
        message: "Please fill all required fields.",
      });
      return;
    }

    const selectedCity = cityList.find((c) => c.city_id === formData.city);

    const payload = {
      company_name: formData.companyName,
      email_id: formData.email,
      address_line1: formData.line1,
      address_line2: formData.line2,
      is_trial: mode === "trial",
      city_id: isNewCity ? null : formData.city,
      city_name: isNewCity ? formData.city : selectedCity?.city_name,
      state_id: formData.state,
      country_id: formData.country,
      phone_no: formData.phoneNumber,
      contact_person_name: formData.contactPersonName,
      contact_person_email: formData.contactPersonEmail,
    };

    try {
      const response = await PostRegistrationRequest(payload);
      if (response.error == false) {
        setAlert({
          open: true,
          type: "success",
          message: response?.data || "Registration successful!",
        });

        setFormData({
          companyName: "",
          email: "",
          line1: "",
          line2: "",
          city: "",
          state: "",
          country: "",
          phoneNumber: "",
          contactPersonName: "",
          contactPersonEmail: "",
        });
        setSubmitted(false);
        // ── Show modal for trial, snackbar for normal registration ──
        if (mode === "trial") {
          setTrialModalOpen(true);
        } else {
          setAlert({
            open: true,
            type: "success",
            message: response?.data || "Registration successful!",
          });
        }
        // setTimeout(() => {
        //     navigate("/");
        // }, 2000);
      }
      if (response.error == true) {
        setAlert({
          open: true,
          type: "error",
          message: response?.data?.message || "Validation Error",
        });
      }
    } catch (error) {
      setAlert({
        open: true,
        type: "error",
        message: "Registration failed. Please try again.",
      });
    }
  };

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#f5f7fa",
        p: 1,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 4,
          width: "100%",
          maxWidth: 700,
          borderRadius: 3,
          position: "relative",
        }}
      >
        <Tooltip title={t("registrationForm.backTooltip")} arrow>
          <IconButton
            onClick={() => navigate(-1)}
            sx={{
              position: "absolute",
              top: 16,
              left: 16,
              color: "primary.main",
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>

        <Typography
          variant="h5"
          align="center"
          sx={{ mb: 2, fontWeight: "bold", color: "primary.main" }}
        >
          {mode === "trial"
            ? "Trial Request"
            : t("registrationForm.registration")}
        </Typography>

        <Typography
          variant="subtitle1"
          sx={{ fontWeight: "bold", mb: 1, color: "secondary.main" }}
        >
          {t("registrationForm.companyInfo")}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label={t("registrationForm.companyName")}
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              fullWidth
              size="small"
              error={submitted && !formData.companyName}
              helperText={
                submitted && !formData.companyName
                  ? "This field is required"
                  : ""
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label={t("registrationForm.email")}
              name="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
              size="small"
               error={submitted && (!formData.email || !isValidEmail(formData.email))}
  helperText={
    submitted && !formData.email
      ? "This field is required"
      : submitted && !isValidEmail(formData.email)
        ? "Enter a valid email address"   // ← shows inline under field
        : ""
  }
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography
          variant="subtitle1"
          sx={{ fontWeight: "bold", mb: 1, color: "secondary.main" }}
        >
          {t("registrationForm.address")}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              label={t("registrationForm.line1")}
              name="line1"
              value={formData.line1}
              onChange={handleChange}
              fullWidth
              size="small"
              error={submitted && !formData.line1}
              helperText={
                submitted && !formData.line1 ? "This field is required" : ""
              }
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label={t("registrationForm.line2")}
              name="line2"
              value={formData.line2}
              onChange={handleChange}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Autocomplete
              freeSolo
              options={cities}
              getOptionLabel={(option: any) =>
                typeof option === "string" ? option : option.label
              }
              onChange={(event, value: any) => {
                if (value && value.value) {
                  const selectedCity = cityList.find(
                    (c) => c.city_id === value.value,
                  );
                  if (selectedCity) {
                    setIsNewCity(false);
                    setFormData((prev) => ({
                      ...prev,
                      city: selectedCity.city_id,
                      state: selectedCity.state_id,
                      country: selectedCity.country_id,
                    }));
                  }
                } else if (typeof value === "string") {
                  setIsNewCity(true);
                  setFormData((prev) => ({
                    ...prev,
                    city: value,
                    state: "",
                    country: "",
                  }));
                } else if (value === null) {
                  // cleared
                  setIsNewCity(false);
                  setFormData((prev) => ({
                    ...prev,
                    city: "",
                    state: "",
                    country: "",
                  }));
                }
              }}
              onInputChange={(event, value, reason) => {
                // fires on every keystroke; mark as new city so state/country unlock
                if (reason === "input") {
                  setIsNewCity(true);
                  setFormData((prev) => ({
                    ...prev,
                    city: value,
                    state: "",
                    country: "",
                  }));
                }
                if (reason === "clear") {
                  setIsNewCity(false);
                  setFormData((prev) => ({
                    ...prev,
                    city: "",
                    state: "",
                    country: "",
                  }));
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("registrationForm.city")}
                  size="small"
                  error={submitted && !formData.city}
                  helperText={
                    submitted && !formData.city ? "This field is required" : ""
                  }
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomDropdown
              label={t("registrationForm.state")}
              name="state"
              value={formData.state}
              options={states}
              onChange={handleChange}
              disabled={!isNewCity}
              error={submitted && !formData.state}
              helperText={
                submitted && !formData.state ? "This field is required" : ""
              }
              inputPadding="10.5px"
            />
          </Grid>
          <Grid item xs={12}>
            <CustomDropdown
              label={t("registrationForm.country")}
              name="country"
              value={formData.country}
              options={countries}
              onChange={handleChange}
              disabled={!isNewCity}
              error={submitted && !formData.country}
              helperText={
                submitted && !formData.country ? "This field is required" : ""
              }
              inputPadding="10.5px"
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography
          variant="subtitle1"
          sx={{ fontWeight: "bold", mb: 1, color: "secondary.main" }}
        >
          {t("registrationForm.contactPerson")}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label={t("registrationForm.contactPersonName")}
              name="contactPersonName"
              value={formData.contactPersonName}
              onChange={handleChange}
              fullWidth
              size="small"
              error={submitted && !formData.contactPersonName}
              helperText={
                submitted && !formData.contactPersonName
                  ? "This field is required"
                  : ""
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label={t("registrationForm.contactPersonEmail")}
              name="contactPersonEmail"
              value={formData.contactPersonEmail}
              onChange={handleChange}
              fullWidth
              size="small"
              error={
                submitted &&
                (!formData.contactPersonEmail ||
                  !isValidEmail(formData.contactPersonEmail))
              }
              helperText={
                submitted && !formData.contactPersonEmail
                  ? "This field is required"
                  : submitted && !isValidEmail(formData.contactPersonEmail)
                    ? "Enter a valid email address"
                    : ""
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label={t("registrationForm.phoneNumber")}
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              fullWidth
              size="small"
              error={
                submitted &&
                (!formData.phoneNumber || !isValidPhone(formData.phoneNumber))
              }
              helperText={
                submitted && !formData.phoneNumber
                  ? "This field is required"
                  : submitted && !isValidPhone(formData.phoneNumber)
                    ? "Enter a valid 10-digit mobile number"
                    : ""
              }
            />
          </Grid>
        </Grid>

        <Box
          textAlign="center"
          sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 2 }}
        >
          <Button
            variant="outlined"
            sx={{
              px: 5,
              py: 1,
              fontWeight: "bold",
              borderRadius: 2,
              borderColor: "#8C7ACE",
              color: "#8C7ACE",
              "&:hover": {
                borderColor: "#7a68c9",
                color: "#7a68c9",
              },
            }}
            onClick={() => navigate("/")}
          >
            {"Back"}
          </Button>
          <Button
            variant="contained"
            sx={{
              px: 5,
              py: 1,
              fontWeight: "bold",
              borderRadius: 2,
              background: "linear-gradient(90deg, #8C7ACE, #58BBC2)",
              "&:hover": {
                background: "linear-gradient(90deg, #7a68c9, #4ca8b2)",
              },
            }}
            onClick={handleSubmit}
          >
            {mode === "trial"
              ? "Request For Trial"
              : t("registrationForm.register")}
          </Button>
        </Box>
      </Paper>
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
      <TrialSuccessModal
        open={trialModalOpen}
        onClose={() => setTrialModalOpen(false)}
        companyEmail={formData.email}
      />
    </Box>
  );
};

export default RegisterScreen;
