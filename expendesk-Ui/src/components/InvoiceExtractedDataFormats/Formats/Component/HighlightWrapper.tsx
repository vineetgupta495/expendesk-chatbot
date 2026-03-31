import React, { ReactNode } from "react";
import { Tooltip, Box } from "@mui/material";
import { highlightStyle } from "../../../../commonStyle"; // adjust the path to your style file
import { authService } from "../../../../services/api";
import { ROLE_CONFIG } from "../../../../config";

interface HighlightWrapperProps {
  fieldName: string;
  children: ReactNode;
  isFieldHighlighted: (field: string) => boolean;
}

const HighlightWrapper: React.FC<HighlightWrapperProps> = ({
  fieldName,
  children,
  isFieldHighlighted,
}) => {
  const highlighted = isFieldHighlighted(fieldName);
  const selectedRole = authService.getSelectedRole();

  // ✅ Check if highlight should be disabled for this role
  const shouldDisableHighlight = ROLE_CONFIG.highlightDisabledRoles.includes(selectedRole);

  // ✅ If highlight is disabled for this role, just return children directly (no tooltip, no style)
  if (shouldDisableHighlight) {
    return <>{children}</>;
  }

  // ✅ Otherwise, apply highlight and tooltip normally
  const content = <Box sx={highlighted ? highlightStyle : {}}>{children}</Box>;

  return highlighted ? (
    <Tooltip title="This field has been edited compared to the original voucher">
      {content}
    </Tooltip>
  ) : (
    content
  );
};

export default HighlightWrapper;
