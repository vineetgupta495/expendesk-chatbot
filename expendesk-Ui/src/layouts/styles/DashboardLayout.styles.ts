import { SxProps, Theme } from '@mui/material';

export const dashboardStyles: Record<string, SxProps<Theme>> = {
  container: {
    display: 'flex',
    minHeight: '100vh',
  },
  main: {
    flexGrow: 1,
    bgcolor: 'customBackground.main',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  content: {
    p: 2,
    flexGrow: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
}; 