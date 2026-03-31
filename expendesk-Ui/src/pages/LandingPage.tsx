import { useState, useEffect } from "react";
import { Container, Typography, Box, AppBar, Toolbar, Button, useMediaQuery, useTheme, Menu, MenuItem, IconButton } from "@mui/material";
import MenuIcon from '@mui/icons-material/Menu';
import FeatureCard from "../components/FeatureCard";
import { useNavigate } from 'react-router-dom';
import reimbursementImg from "../assets/reimbursement.jpg";
import landingPageSlider1Img from "../assets/landing_page_slider1.jpg";
import xpendeskLogo from "../assets/xpendesk-logo.png";
import dataExtractionGif from "../assets/data_extraction_from_image.gif";
import analysisGif from "../assets/Analysis.gif";
import travelPolicyGif from "../assets/travel_policy_gif.gif";
import LanguageSelector from "../languageSelector/LanguageSelector";

const AutomatedDataExtractionIcon = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '128px' }}>
    <Box 
      component="img" 
      src={dataExtractionGif} 
      alt="Automated Data Extraction" 
      sx={{ 
        width: '100%', 
        maxWidth: '200px',
        height: 'auto',
        borderRadius: 1
      }} 
    />
  </Box>
);

const ExpenditureAnalysisIcon = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '128px' }}>
    <Box 
      component="img" 
      src={analysisGif} 
      alt="Expenditure Analysis" 
      sx={{ 
        width: '100%', 
        maxWidth: '200px',
        height: 'auto',
        borderRadius: 1
      }} 
    />
  </Box>
);

const TravelPolicyIcon = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '128px' }}>
    <Box 
      component="img" 
      src={travelPolicyGif} 
      alt="Travel Policy" 
      sx={{ 
        width: '100%', 
        maxWidth: '200px',
        height: 'auto',
        borderRadius: 1
      }} 
    />
  </Box>
);


const HeroImage = () => {
  const [currentImage, setCurrentImage] = useState(0);
  const images = [reimbursementImg, landingPageSlider1Img];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prevImage) => (prevImage === 0 ? 1 : 0));
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <Box 
      sx={{ 
        position: 'relative', 
        width: '100%', 
        height: { xs: '300px', sm: '350px', md: '400px' }, 
        overflow: 'hidden',
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      }}
    >
      {images.map((src, index) => (
        <Box 
          key={index}
          component="img"
          src={src}
          alt={`Hero image ${index + 1}`}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'opacity 0.5s ease-in-out',
            opacity: currentImage === index ? 1 : 0,
          }}
        />
      ))}
    </Box>
  );
};


const Logo = () => (
  <Box sx={{ display: 'flex', alignItems: 'center' }}>
    <Box 
      component="img" 
      src={xpendeskLogo} 
      alt="XPENDESK" 
      sx={{ 
        height: 40,
        width: 'auto'
      }} 
    />
  </Box>
);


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

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const featureData = [
    {
      id: 1,
      icon: <AutomatedDataExtractionIcon />,
      title: "Automated Data Extraction From Invoices",
      description: "Upload an image of an invoice and see the magic! Key data points will be automatically extracted!",
    },
    {
      id: 2,
      icon: <ExpenditureAnalysisIcon />,
      title: "Detailed Analysis of your Expenditure",
      description: "Track your expenditure. We will prove detailed monthwise expenditure on different bills.",
    },
    {
      id: 3,
      icon: <TravelPolicyIcon />,
      title: "Integrated With your Travel Policy",
      description: "Our technology will give you a warning if you exceed your limit of expenditure.",
    },
  ];

  return (
    <Box sx={{ 
      width: '100%', 
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative'
    }}>
      <DecorativeShape />
      
      <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid rgba(0, 0, 0, 0.12)', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <Toolbar>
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
                <MenuItem onClick={handleLogin}>Login</MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 2 }}>
               <LanguageSelector />
              <Button color="inherit" onClick={handleLogin}>Login</Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 8, mb: 4 }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          gap: 4
        }}>
          <Box sx={{ 
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 2
          }}>
            <Typography variant="h2" component="h1" sx={{ 
              fontWeight: 'bold',
              color: '#1a237e',
              textAlign: 'left'
            }}>
              Simplify Your Expense Management
            </Typography>
            <Typography variant="h5" sx={{ 
              color: '#666',
              textAlign: 'left',
              mb: 2
            }}>
              Automate your expense tracking and reimbursement process with our AI-powered solution.
            </Typography>
          </Box>
          <Box sx={{ 
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <HeroImage />
          </Box>
        </Box>
      </Container>

      <Box sx={{ mt: 12, bgcolor: 'rgb(37, 150, 190)', p: 6, borderRadius: 2 }}>
        <Typography 
          variant="h3" 
          component="h2" 
          sx={{ 
            textAlign: 'center',
            mb: 6,
            fontWeight: 600,
            color: 'white'
          }}
        >
          Key Features
        </Typography>
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 4
        }}>
          {featureData.map((feature) => (
            <FeatureCard
              key={feature.id}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default LandingPage; 