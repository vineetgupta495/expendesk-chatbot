import { forwardRef, ReactNode } from 'react';
import { useTheme, SxProps } from '@mui/material/styles';
import {
  Card,
  CardContent,
  CardHeader,
  Divider,
  Typography,
  CardProps
} from '@mui/material';

// constant
const headerSX = {
  "& .MuiCardHeader-action": { mr: 0 },
  padding: '4px',  // Add this line to reduce padding
  display: 'flex',
  alignItems: 'center'
};

interface MainCardProps extends Omit<CardProps, 'title' | 'content'> {
  border?: boolean;
  boxShadow?: boolean;
  children: ReactNode;
  content?: boolean;
  contentClass?: string;
  contentSX?: SxProps;
  darkTitle?: boolean;
  secondary?: ReactNode | string;
  shadow?: string;
  sx?: SxProps;
  title?: ReactNode | string;
  headerStyle?: SxProps;
}

const MainCard = forwardRef<HTMLDivElement, MainCardProps>(
  (
    {
      border = true,
      boxShadow,
      children,
      content = true,
      contentClass = '',
      contentSX = { padding: '10px' },
      darkTitle,
      secondary,
      shadow,
      sx = {},
      title,
      headerStyle,
      ...others
    },
    ref
  ) => {
    const theme = useTheme();

    return (
      <Card
        ref={ref}
        {...others}
        sx={{
          border: border ? '1px solid' : 'none',
          borderColor: theme.palette.primary.customShades?.[200],
          ':hover': {
            boxShadow: boxShadow
              ? shadow || '0 2px 14px 0 rgb(32 40 45 / 8%)'
              : 'inherit'
          },
          ...sx
        }}
      >
        {/* card header and action */}
        {title && (
          <CardHeader
            sx={{
              ...(headerStyle || headerSX),
              padding: '4px',  // Force override padding
              display: 'flex',
              alignItems: 'center'
            }}
            title={darkTitle ? <Typography variant="h3">{title}</Typography> : title}
            action={secondary}
          />
        )}

        {/* content & header divider */}
        {title && <Divider />}

        {/* card content */}
        {content ? (
          <CardContent sx={{ 
            ...contentSX,
            '&:last-child': {
              paddingBottom: '0px'
            }
          }} 
           className={contentClass}>
            {children}
          </CardContent>
        ) : (
          children
        )}
      </Card>
    );
  }
);

export default MainCard;
