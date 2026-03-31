
import { SxProps, Theme } from "@mui/material";

export const headerStyles = (
  theme: Theme,
  role: number
): Record<string, SxProps<Theme>> => {
  const ROLE = {
    APPROVER: 3,
    USER: 1,
  };

  console.log("role in header", role);

  return {
    appBar: {
      backgroundColor:
        role !== ROLE.USER
          ? theme.palette.secondary.customShades?.[600]  // ✅ safe
          : theme.palette.primary.light,
      color: theme.palette.text.primary,
      boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
    },

    title: {
      flexGrow: 1,
    },
    actions: {
      display: "flex",
      alignItems: "center",
      gap: 1,
    },
    avatar: {
      width: 32,
      height: 32,
    },
    avatarButton: {
      ml: 2,
    },
  };
};
