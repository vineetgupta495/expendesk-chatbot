import { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Button,
  useMediaQuery,
  useTheme,
  Menu,
  MenuItem,
  IconButton,
  Typography
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate } from 'react-router-dom';
import Logo from '../../components/Logo';
import HeroImage from './components/HeroSection';
import Features from './components/Features';
import LanguageSelector from '../../languageSelector/LanguageSelector';
import { useTranslation } from 'react-i18next';

const DecorativeShape = () => (
  <Box sx={{
    position: 'absolute',
    top: 0,
    right: 0,
    width: { xs: '150px', md: '250px' },
    height: { xs: '150px', md: '250px' },
    borderBottomLeftRadius: '100%',
    background: 'linear-gradient(135deg, #008080 0%, #006666 100%)',
    zIndex: 0
  }} />
);

const LandingPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const { t } = useTranslation()
  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    handleClose();
  };

  return (
    <Box sx={{
      width: '100%',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative'
    }}>
      <DecorativeShape />

      <AppBar
        position="static"
        color="transparent"
        elevation={0}
        sx={{ borderBottom: '1px solid rgba(0, 0, 0, 0.12)', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
      >
        <Toolbar sx={{ position: 'relative' }}>
          <Logo />
          <Box sx={{ flexGrow: 1 }} />

          {isMobile ? (
            <>
              <IconButton
                size="large"
                edge="end"
                color="inherit"
                aria-label="menu"
                onClick={handleMenu}
              >
                <MenuIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem><LanguageSelector /></MenuItem>
                <MenuItem onClick={() => handleNavigation('/about')}>{t("Expense.AboutUs")}</MenuItem>
                <MenuItem onClick={() => handleNavigation('/contact')}>{t("Expense.Contact")}</MenuItem>
                <MenuItem onClick={() => handleNavigation('/auth/login')}>{t("Expense.Login")}</MenuItem>
                <MenuItem onClick={() => handleNavigation('/register')}>{t("LandingPage.Register")}</MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box sx={{ minWidth: 120 }}>
                <LanguageSelector />
              </Box>

              <Button color="inherit" onClick={() => handleNavigation('/about')}>{t("LandingPage.AboutUs")}</Button>
              <Button color="inherit" onClick={() => handleNavigation('/contact')}>{t("LandingPage.Contact")}</Button>

              <Button
                variant="contained"
                onClick={() => handleNavigation('/auth/login')}
                sx={{
                  backgroundColor: '#9575cd',
                  '&:hover': { backgroundColor: '#7e57c2' },
                }}
              >
                {t("LandingPage.Login")}
              </Button>

              <Typography variant="body2">
                {t("LandingPage.NewHere")}{" "}
                <Button
                  variant="contained"
                  onClick={() => navigate('/register')}
                  sx={{
                    backgroundColor: '#9575cd',
                    '&:hover': { backgroundColor: '#7e57c2' },
                  }}
                >
                  {t("LandingPage.RegisterHere")}
                </Button>
              </Typography>


            </Box>

          )}
        </Toolbar>
      </AppBar>

      <Box sx={{ p: { xs: 2, sm: 4, md: 6 }, flex: 1 }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <HeroImage />
          <Box sx={{ mt: 6 }}>
            <Features />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default LandingPage;
