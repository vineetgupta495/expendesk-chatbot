import { useState, useEffect } from 'react';
import { Box, Drawer, IconButton, useTheme } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import Logo from '../../../components/Logo';
import { sidebarStyles } from '../../styles/Sidebar.styles';
import { getMenuByRole, getTransformedMenuFromCache } from '../Menu/MenuRollMapping'; // Add getTransformedMenuFromCache import
import SidebarMenu from './SidebarMenu';
import { MenuItem } from '../../../intefaces/MenuItemInterface';
import { useNavigate } from 'react-router-dom';

const DRAWER_WIDTH = 240;

const Sidebar = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [currentMenuItems, setCurrentMenuItems] = useState<MenuItem[]>([]);
  const [selectedRole, setSelectedRole] = useState<number>(1);

  const navigateToFirstValidPath = (menuItems: MenuItem[]) => {
    const firstPath = findFirstValidPath(menuItems);
    if (firstPath) {
      navigate(firstPath);
    }
  };

  const findFirstValidPath = (items: MenuItem[]): string | null => {
    for (const item of items) {
      if (item.path) return item.path;
      if (item.children && item.children.length > 0) {
        const childPath = findFirstValidPath(item.children);
        if (childPath) return childPath;
      }
    }
    return null;
  };

  // Helper function to get current role
  const getCurrentRole = (): string => {
    return String(localStorage.getItem('selectedRole') || '1');
  };

  useEffect(() => {
    const fetchMenuItems = async () => {
      const role = getCurrentRole();
      const menuItems = await getMenuByRole(role);
      //console.log("selectedRole", role);
      setSelectedRole(Number(role));
      setCurrentMenuItems(menuItems);
      navigateToFirstValidPath(menuItems);
    };

    fetchMenuItems();
  }, []);

  useEffect(() => {
    const handleRoleChange = async () => {
      const role = getCurrentRole();
      setSelectedRole(Number(role));  
      const menuItems = await getMenuByRole(role);
      setCurrentMenuItems(menuItems);
      navigateToFirstValidPath(menuItems);
    };

    // ADD: Handle language change using cached data
    const handleLanguageChange = () => {
      console.log('Language changed, updating sidebar menu');
      const role = getCurrentRole();
      setSelectedRole(Number(role));  
      
      // Use cached menu data transformed with new language
      const transformedMenu = getTransformedMenuFromCache(role);
      
      if (transformedMenu && transformedMenu.length > 0) {
        setCurrentMenuItems(transformedMenu);
        console.log('Sidebar menu updated with new language');
      } else {
        // Fallback: fetch fresh data if no cache available
        console.log('No cached data found, fetching fresh menu data');
        handleRoleChange();
      }
    };

    // Listen for storage changes (role changes)
    window.addEventListener('storage', handleRoleChange);
    
    // ADD: Listen for language changes
    window.addEventListener('languageChanged', handleLanguageChange as EventListener);

    return () => {
      window.removeEventListener('storage', handleRoleChange);
      window.removeEventListener('languageChanged', handleLanguageChange as EventListener);
    };
  }, []);

  return (
    <Drawer
      variant="permanent"
      sx={sidebarStyles.drawer({ isOpen, drawerWidth: DRAWER_WIDTH, selectedRole})}
    >
      <Box sx={sidebarStyles.header}>
        {isOpen && <Logo />}
        <IconButton 
          onClick={() => setIsOpen(!isOpen)} 
          sx={{ color: theme.palette.primary.dark }}
        >
          <MenuIcon />
        </IconButton>
      </Box>

      <SidebarMenu 
        menuItems={currentMenuItems}
        isOpen={isOpen}
        selectedRole={selectedRole} // Pass current role as prop
      />
    </Drawer>
  );
};

export default Sidebar;
