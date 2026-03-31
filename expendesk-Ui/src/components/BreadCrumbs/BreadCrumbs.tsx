import { Breadcrumbs as MuiBreadcrumbs, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import HomeIcon from '@mui/icons-material/Home';
import MainCard from '../MainCard/MainCard';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  return (
    <MainCard>
    <MuiBreadcrumbs
      aria-label="breadcrumb"
      sx={{
        margin: 0,
        fontSize: '1rem',
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        fontWeight: 400,
        letterSpacing: '0.00938em',
        color: '#666',
      }}
    >
      <Link component={RouterLink} to="/dashboard" color="primary.customShades.800">
        <HomeIcon />
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return isLast ? (
          <Typography key={item.label} color="primary.customShades.800" variant="body2">
            {item.label}
          </Typography>
        ) : (
          <Typography
            key={item.label}
            component={RouterLink}
            to={item.path || '#'}
            color="primary.customShades.800"
          >
            {item.label}
          </Typography>
        );
      })}
    </MuiBreadcrumbs>
    </MainCard>
  );
};

export default Breadcrumbs;
