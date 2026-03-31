import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {

  interface PaletteColor {
    customShades?: {
      200: string;
      800: string;
      600?: string;
    };
  }

  interface SimplePaletteColorOptions {
    customShades?: {
      200: string;
      800: string;
      600?: string;
    };
  }
  interface Palette {
    customBackground: {
      sidebar: string;
      main: string;
      approversidebar: string;
    };
  }
  interface PaletteOptions {
    customBackground: {
      sidebar: string;
      main: string;
      approversidebar: string;
    };
  }
}


export const theme = createTheme({
  palette: {
    secondary: {
      main: '#067078',
      light: '#eef2f6',
      dark: '#58BBC2',
      customShades: {
        200: '#a5d3d6',
        800: '#067078',
        600: '#d1ebed'
      },
      contrastText: '#ffffff',
    },
    primary: {
      main: '#8C7ACE',
      light: '#ede7f6',
      dark: '#8C7ACE',
      customShades:{
      200: '#f2f0f5',
      800: '#7b62c4'
    },
      contrastText: '#ffffff',
    },
    customBackground: {
      sidebar: '#ebe7fc',
      main: '#f0f2f5',
      approversidebar: '#d1ebed',
    },
    background: {
        default: '#f0f2f5', // Update with your background color
      },
    text: {
    primary: '#333', // Update with your text color
    secondary: '#666',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    body1: {
      fontSize: '1rem',
    },
    body2: {
      fontSize: '0.875rem',
    },
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: '1px solid rgba(0, 0, 0, 0.12)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'white',
          color: 'text.primary',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          margin: '0 8px',
          '&.Mui-selected': {
            backgroundColor: 'rgba(103, 30, 221, 0.2)',
            '&:hover': {
              backgroundColor: 'rgba(103, 30, 221, 0.15)',
            },
          },
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: 'none',
            borderRadius: '4px',
            boxShadow: `0 0 0 2px`, // Using your primary color with 40% opacity
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: 'none',
          },
          '&.Mui-selected': {
            '&:focus-visible': {
              outline: 'none',
              boxShadow: `0 0 0 2px`,
            },
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          '&:focus': {
            outline: 'none !important',
          },
          '&:focus-visible': {
            // outline: `2px solid`,
            outlineOffset: '2px',
          },
        },
        '.css-12xaegf-MuiStack-root': {
          display: 'flex',
          WebkitDisplay: 'flex',
          msFlexbox: 'flex',
          WebkitFlex: 'flex',
          flexDirection: 'column',
          WebkitFlexDirection: 'column',
          msFlexDirection: 'column',
          width: '100%',
          padding: '0px !important',
        }
      },
    },
  },
});