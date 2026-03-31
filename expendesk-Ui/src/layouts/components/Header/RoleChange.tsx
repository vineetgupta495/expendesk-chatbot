import React, { useState, useEffect } from "react";
import CustomDropdown from "../../../components/InputFields/SelectDropDownField";
import { authService } from "../../../services/api";
import { GetRoles } from "../../../server/api/getAllRoles";
import { Box } from "@mui/material";

interface RoleOption {
  label: string;
  value: number;
}

const ALL_ROLES_KEY = "allRoles";

const RoleDropdown: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<number>(
    authService.getSelectedRole() || 1
  );
  const [filteredOptions, setFilteredOptions] = useState<RoleOption[]>([]);

  useEffect(() => {
    const loadRoles = async () => {
      try {
        let rolesFromStorage: RoleOption[] = [];

        const storedRoles = localStorage.getItem(ALL_ROLES_KEY);
        if (storedRoles) {
          rolesFromStorage = JSON.parse(storedRoles);
        } else {
          const response = await GetRoles();
          rolesFromStorage = response.data || [];
          localStorage.setItem(ALL_ROLES_KEY, JSON.stringify(rolesFromStorage));
        }
        const listOfRoleString = authService.getListOfRoleId();
        let listOfRole: number[] = [];

        try {
          if (listOfRoleString) {
            listOfRole = JSON.parse(listOfRoleString);
          }
        } catch (err) {
          console.error("Invalid listOfRole in localStorage:", err);
        }

        const allowedRoles = new Set([...listOfRole, 1]);

        const filtered = rolesFromStorage.filter(role =>
          allowedRoles.has(role.value)
        );

        setFilteredOptions(filtered);
      } catch (error) {
        console.error("Failed to load roles:", error);
      }
    };

    loadRoles();
  }, []);

  const handleRoleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    localStorage.setItem("selectedRole", value.toString());
    setSelectedRole(value);
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <Box
      sx={{
        width: 150,
        borderRadius: 1,
        display: "inline-block",
      }}
    >
      <CustomDropdown
        label="Select Role"
        name="userRole"
        value={selectedRole}
        options={filteredOptions}
        onChange={handleRoleChange}
        fullWidth
      />
    </Box>
  );
};

export default RoleDropdown;
