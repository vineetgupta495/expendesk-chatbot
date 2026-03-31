import { useState, useEffect } from 'react';
import { Box, Button, Grid, Typography } from '@mui/material';
import reimbursementImg from "../../../assets/reimbursement.jpg";
import landingPageSlider1Img from "../../../assets/landing_page_slider1.jpg";
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

const HeroSection = () => {
  const [currentImage, setCurrentImage] = useState(0);
  const navigate = useNavigate();
  const images = [reimbursementImg, landingPageSlider1Img];
  const { t } = useTranslation()
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prevImage) => (prevImage === 0 ? 1 : 0));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      sx={{
        maxWidth: '1200px',
        mx: 'auto',
        px: { xs: 2, md: 4 },
        py: { xs: 4, md: 6 },
        position: 'relative',
      }}
    >
      <Grid container spacing={4} alignItems="center">
        <Grid item xs={12} md={6}>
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
        </Grid>
        <Grid item xs={12} md={6}>
          <Box>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.5rem', md: '3.5rem' },
                fontWeight: 700,
                color: 'primary.main',
                mb: 2,
                lineHeight: 1.2,
              }}
            >
              {t("LandingPage.Expense")}
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '2rem', md: '2.5rem' },
                fontWeight: 600,
                mb: 3,
              }}
            >
              {t("LandingPage.subTitle")}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontSize: { xs: '1rem', md: '1.1rem' },
                color: 'text.secondary',
                mb: 4,
                lineHeight: 1.6,
              }}
            >
              {t("LandingPage.SSubTitle")}
            </Typography>

            <Button
              variant="contained"
              color='secondary'
              size="medium"
              onClick={() => navigate("/trial-request")}
              sx={{
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                '&:hover': {
                  boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
                },
              }}
            >
              Send Trial Request
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(149,117,205,0.1) 0%, rgba(149,117,205,0) 70%)',
          borderRadius: '50%',
          zIndex: -1,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: '20%',
          width: '150px',
          height: '150px',
          background: 'radial-gradient(circle, rgba(149,117,205,0.1) 0%, rgba(149,117,205,0) 70%)',
          borderRadius: '50%',
          zIndex: -1,
        }}
      />
    </Box>
  );
};

export default HeroSection; 