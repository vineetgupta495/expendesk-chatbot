import React from "react";
import { Button, Tooltip} from "@mui/material";

type RoundActionButtonProps<T = void> = {
  title: string;
  color: "success" | "error" | "primary" | "warning" | "info" | "secondary";
  icon: React.ReactNode;
  onClick: (arg: T) => void;
  payload: T;
};

const RoundActionButton = <T,>({
  title,
  color,
  icon,
  onClick,
  payload,
}: RoundActionButtonProps<T>) => {


  return (
    <Tooltip
      title={title}
      placement="top"
      arrow
      componentsProps={{
        tooltip: {
          sx: {
            backgroundColor: "#1e1e2f",
            color: "#fff",
            fontSize: 12,
            fontWeight: 500,
            borderRadius: 1,
            boxShadow: 3,
            px: 1.5,
            py: 0.5,
          },
        },
        arrow: {
          sx: {
            color: "#1e1e2f",
          },
        },
      }}
    >
      <Button
        variant="contained"
        color={color}
        size="small"
        onClick={() => onClick(payload)}
        sx={{
          minWidth: 25,
          height: 25,
          minHeight: 0,
          padding: 0,
          borderRadius: "50%",
          boxShadow: "none",
          "&:hover": {
            backgroundColor: (theme) => theme.palette[color].dark,
          },
        }}
      >
        {icon}
      </Button>
    </Tooltip>
  );
};

export default RoundActionButton;
