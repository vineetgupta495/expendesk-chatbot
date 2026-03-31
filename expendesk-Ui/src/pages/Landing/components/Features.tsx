import { Box, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import FeatureCard from '../../../components/FeatureCard';
import dataExtractionGif from "../../../assets/data_extraction_from_image.gif";
import analysisGif from "../../../assets/Analysis.gif";
import travelPolicyGif from "../../../assets/travel_policy_gif.gif";

const FeatureIcon = ({ src, alt }: { src: string; alt: string }) => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '128px' }}>
    <Box 
      component="img" 
      src={src} 
      alt={alt} 
      sx={{ 
        width: '100%', 
        maxWidth: '200px',
        height: 'auto',
        borderRadius: 1
      }} 
    />
  </Box>
);

const Features = () => {
  const { t } = useTranslation();

  const featureData = [
    {
      id: 1,
      icon: <FeatureIcon src={dataExtractionGif} alt={t('LandingPage.title1')} />,
      title: t('LandingPage.title1'),
      description: t('LandingPage.title1Desc'),
    },
    {
      id: 2,
      icon: <FeatureIcon src={analysisGif} alt={t('LandingPage.title2')} />,
      title: t('LandingPage.title2'),
      description: t('LandingPage.title2Desc'),
    },
    {
      id: 3,
      icon: <FeatureIcon src={travelPolicyGif} alt={t('LandingPage.title3')} />,
      title: t('LandingPage.title3'),
      description: t('LandingPage.title3Desc'),
    },
  ];

  return (
    <Box sx={{ maxWidth: '1200px', mx: 'auto', px: 2 }}>
      <Grid container spacing={4} justifyContent="center">
        {featureData.map((feature) => (
          <Grid item xs={12} sm={6} md={4} key={feature.id}>
            <FeatureCard
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Features;
