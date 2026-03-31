// client/src/components/FeatureCard.tsx
import { useState } from 'react';
import { Box, Typography, Card, CardContent, CardActionArea } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export default function FeatureCard({ icon, title, description }: Readonly<FeatureCardProps>) {
  const [isHovered, setIsHovered] = useState(false);
  const {t} =useTranslation()
  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s ease',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: isHovered 
          ? '0 8px 16px rgba(0,0,0,0.1)' 
          : '0 2px 4px rgba(0,0,0,0.1)',
        borderRadius: 1
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
        <Box sx={{ mb: 3 }}>
          {icon}
        </Box>
        
        <Typography 
          variant="h6" 
          component="h3" 
          sx={{ 
            fontWeight: 500, 
            color: '#333333', 
            mb: 1,
            fontSize: '1.125rem'
          }}
        >
          {title}
        </Typography>
        
        <Typography 
          variant="body2" 
          color="textSecondary" 
          sx={{ 
            mb: 2,
            color: '#666666'
          }}
        >
          {description}
        </Typography>
        
        <Box sx={{ mt: 'auto' }}>
          <CardActionArea 
            component="a" 
            href="#"
            sx={{ 
              display: 'inline-flex', 
              width: 'auto',
              p: 0,
              mt: 1,
              color: '#0288d1',
              fontSize: '0.875rem',
              fontWeight: 500,
              transition: 'all 0.2s ease',
              '&:hover': {
                color: '#01579b',
                textDecoration: 'underline',
                background: 'transparent'
              }
            }}
          >
           {t("LandingPage.LearnMore")}
          </CardActionArea>
        </Box>
      </CardContent>
    </Card>
  );
} 