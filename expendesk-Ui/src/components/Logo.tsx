import { Box } from '@mui/material';
import xpendeskLogo from '../assets/xpendesk-logo.png';

interface LogoProps {
  height?: string;
  width?: string;
}

const Logo = ({ height = '40px', width = 'auto' }: LogoProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <img 
        src={xpendeskLogo} 
        alt="Xpendesk Logo" 
        style={{
          height,
          width
        }}
      />
    </Box>
  );
};

export default Logo; 