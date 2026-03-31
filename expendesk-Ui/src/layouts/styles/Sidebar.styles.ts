import { SxProps, Theme } from '@mui/material';

interface SidebarStyleProps {
  isOpen: boolean;
  drawerWidth: number;
  selectedRole?: number;
}

export const sidebarStyles = {
  drawer: ({ isOpen, drawerWidth, selectedRole }: SidebarStyleProps): SxProps<Theme> => ({
    width: isOpen ? drawerWidth : 82,
    flexShrink: 0,
    '& .MuiDrawer-paper': {
      width: isOpen ? drawerWidth : 82,
      boxSizing: 'border-box',
      backgroundColor:
        selectedRole !== 1
          ? 'customBackground.approversidebar'
          : 'customBackground.sidebar',
      transition: 'width 0.3s ease',
      overflowX: 'hidden',
    },
  }),
  header: {
    p: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  list: {
    mt: 2,
  },
  listItem: {
    minHeight: 48,
    px: 2.5,

  },
  listItemIcon: {
    minWidth: 36,
    color: 'primary.dark',
  },
  nestedList: {
    pl: 6,
  },
}; 