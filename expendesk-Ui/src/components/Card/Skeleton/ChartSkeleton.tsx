import React from "react";
import Skeleton from "@mui/material/Skeleton";

const size = {
  width: 160,
  height: 160,
};

const ChartSkeleton: React.FC = () => (
  <div
    style={{
      width: size.width,
      height: size.height,
      borderRadius: "50%",
      overflow: "hidden",
    }}
  >
    <Skeleton
      animation="wave"
      variant="circular"
      width={size.width}
      height={size.height}
    />
  </div>
);

export default ChartSkeleton;
