import { List, Box } from '@mui/material';
import { sidebarStyles } from '../../styles/Sidebar.styles';
import SidebarMenuItem from './SidebarMenuItem';
import { MenuItem } from '../../../intefaces/MenuItemInterface';

interface SidebarMenuProps {
  menuItems: MenuItem[];
  isOpen: boolean;
  selectedRole?: number; // New prop to receive current role
}

const SidebarMenu = ({ menuItems, isOpen, selectedRole }: SidebarMenuProps) => {
  return (
    <List sx={sidebarStyles.list}>
      {menuItems.map((item) => (
        <Box key={item.title}>
          <SidebarMenuItem 
            item={item}
            isOpen={isOpen}
            selectedRole={selectedRole}
          />
        </Box>
      ))}
    </List>
  );
};

export default SidebarMenu;