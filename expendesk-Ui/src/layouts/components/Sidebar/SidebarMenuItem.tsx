import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useTheme,
  Box,
  alpha,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { sidebarStyles } from '../../styles/Sidebar.styles';
import { MenuItem } from '../../../intefaces/MenuItemInterface';
import { Popover, MenuItem as MuiMenuItem } from "@mui/material";
import { useState } from "react";

interface SidebarMenuItemProps {
  item: MenuItem;
  isOpen: boolean;
  isChild?: boolean;
  selectedRole?: number;
}

const SidebarMenuItem = ({ item, isOpen, isChild = false }: SidebarMenuItemProps) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const handlePopoverOpen = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handlePopoverClose = () => setAnchorEl(null);

  const handleItemClick = (menuItem: MenuItem) => {
    if (menuItem.path) navigate(menuItem.path);
  };

  const isSelected =
    location.pathname === item.path ||
    !!item.menu_sub_urls?.includes(location.pathname);

  const hasChildren = item.children && item.children.length > 0;

  const isChildActive = item.children?.some(
    (child) =>
      location.pathname === child.path ||
      !!child.menu_sub_urls?.includes(location.pathname)
  );

  // ---------- Parent with children (EXPANDED) ----------
  if (hasChildren && isOpen && !isChild) {
    return (
      <Box
        sx={{
          mb: 0.5,
          mx: 1,
          borderRadius: 1.5,
          overflow: 'hidden',
          border: `1px solid ${isChildActive
            ? alpha(theme.palette.primary.main, 0.25)
            : alpha(theme.palette.divider, 0.6)}`,
          bgcolor: isChildActive
            ? alpha(theme.palette.primary.main, 0.04)
            : alpha(theme.palette.action.hover, 0.3),
          transition: 'all 0.2s ease',
        }}
      >
        {/* Section Header */}
        <Box
          sx={{
            px: 1.5,
            py: 0.7,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            borderBottom: `1px solid ${isChildActive
              ? alpha(theme.palette.primary.main, 0.15)
              : alpha(theme.palette.divider, 0.5)}`,
            bgcolor: isChildActive
              ? alpha(theme.palette.primary.main, 0.07)
              : 'transparent',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              color: isChildActive
                ? theme.palette.primary.main
                : theme.palette.text.secondary,
              '& svg': { fontSize: '1rem' },
            }}
          >
            {item.icon}
          </Box>

          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              fontSize: '0.68rem',
              letterSpacing: 0.9,
              textTransform: 'uppercase',
              color: isChildActive
                ? theme.palette.primary.main
                : theme.palette.text.secondary,
            }}
          >
            {item.title}
          </Typography>

          {/* Child count badge */}
          <Box
            sx={{
              ml: 'auto',
              width: 18,
              height: 18,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: isChildActive
                ? alpha(theme.palette.primary.main, 0.15)
                : alpha(theme.palette.text.disabled, 0.1),
              color: isChildActive
                ? theme.palette.primary.main
                : theme.palette.text.disabled,
              fontSize: '0.6rem',
              fontWeight: 700,
            }}
          >
            {item.children?.length}
          </Box>
        </Box>

        {/* Children */}
        <List disablePadding sx={{ py: 0.25 }}>
          {item.children?.map((child) => (
            <SidebarMenuItem key={child.title} item={child} isOpen={isOpen} isChild={true} />
          ))}
        </List>
      </Box>
    );
  }

  // ---------- Leaf node or Child ----------
  if (!hasChildren || isChild) {
    return (
      <ListItem disablePadding sx={{ px: isChild ? 0.5 : 0 }}>
        <Tooltip title={!isOpen ? item.title : ''} placement="right">
          <ListItemButton
            onClick={() => handleItemClick(item)}
            selected={isSelected}
            sx={{
              ...(!isChild && sidebarStyles.listItem),
              width: '100%',
              justifyContent: isOpen ? 'flex-start' : 'center',
              flexDirection: !isOpen ? 'column' : 'row',
              py: !isOpen ? 1.2 : isChild ? 0.6 : 0.8,
              mx: 0,
              px: isOpen ? (isChild ? 1.2 : 2) : 1,
              borderRadius: isChild ? 1 : 0,
              transition: 'all 0.15s ease',
              position: 'relative',
              bgcolor: isSelected
                ? isChild ? alpha(theme.palette.primary.main, 0.1) : theme.palette.action.selected
                : 'inherit',
              '&:hover': {
                bgcolor: isChild
                  ? alpha(theme.palette.primary.main, 0.07)
                  : theme.palette.action.hover,
              },
              // Left accent for selected child
              ...(isSelected && isChild && {
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: '15%',
                  height: '70%',
                  width: 2.5,
                  borderRadius: '0 2px 2px 0',
                  bgcolor: theme.palette.primary.main,
                },
              }),
              '&.Mui-selected': {
                bgcolor: isChild
                  ? alpha(theme.palette.primary.main, 0.1)
                  : theme.palette.action.selected,
                borderRadius: isChild ? 1 : 0,
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: isOpen ? (isChild ? 1.2 : 3) : 0,
                mb: !isOpen ? 0.4 : 0,
                justifyContent: 'center',
                color: isSelected ? theme.palette.primary.main : theme.palette.primary.dark,
                '& svg': isChild ? { fontSize: '0.95rem' } : {},
                ...(isSelected && !isChild && {
                  boxShadow: '0 3px 6px rgba(0,0,0,0.4)',
                  borderRadius: '7px',
                  padding: '7px',
                  backgroundColor: theme.palette.background.paper,
                  transform: 'translateY(-2px)',
                  transition: 'all 0.2s ease-in-out',
                }),
              }}
            >
              {item.icon}
            </ListItemIcon>

            {/* Collapsed label */}
            {!isOpen && (
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  fontWeight: isSelected ? 900 : 700,
                  color: isSelected ? theme.palette.primary.main : theme.palette.text.secondary,
                  textAlign: 'center',
                  lineHeight: 1,
                }}
              >
                {item.title}
              </Typography>
            )}

            {/* Expanded label */}
            {isOpen && (
              <ListItemText
                primary={item.title}
                primaryTypographyProps={{
                  variant: 'body2',
                  sx: {
                    fontWeight: isSelected ? 700 : isChild ? 500 : 600,
                    fontSize: isChild ? '0.8rem' : undefined,
                    color: isSelected
                      ? theme.palette.primary.main
                      : isChild
                        ? theme.palette.text.secondary
                        : theme.palette.text.primary,
                    letterSpacing: 0.2,
                  },
                }}
              />
            )}
          </ListItemButton>
        </Tooltip>
      </ListItem>
    );
  }

  // ---------- Parent with children (COLLAPSED) ----------
  if (hasChildren && !isOpen) {
    return (
      <>
        <ListItem disablePadding>
          <Tooltip title={item.title} placement="right">
            <ListItemButton
              onMouseEnter={handlePopoverOpen}
              sx={{
                justifyContent: 'center',
                flexDirection: 'column',
                py: 1.2,
                mx: 0.5,
                borderRadius: 1.5,
                position: 'relative',
                bgcolor: isChildActive
                  ? alpha(theme.palette.primary.main, 0.09)
                  : 'transparent',
                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.07) },
                // Dot indicator
                ...(isChildActive && {
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    right: 5,
                    top: 5,
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    bgcolor: theme.palette.primary.main,
                  },
                }),
                transition: 'all 0.2s ease',
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  justifyContent: 'center',
                  p: '5px',
                  borderRadius: '7px',
                  bgcolor: isChildActive
                    ? alpha(theme.palette.primary.main, 0.12)
                    : 'transparent',
                  color: isChildActive
                    ? theme.palette.primary.main
                    : theme.palette.primary.dark,
                  transition: 'all 0.2s ease',
                }}
              >
                {item.icon}
              </ListItemIcon>

              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textAlign: 'center',
                  lineHeight: 1,
                  mt: 0.4,
                  color: isChildActive
                    ? theme.palette.primary.main
                    : theme.palette.text.secondary,
                }}
              >
                {item.title}
              </Typography>
            </ListItemButton>
          </Tooltip>
        </ListItem>

        {/* Hover Popover */}
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handlePopoverClose}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          disableRestoreFocus
          PaperProps={{
            onMouseLeave: handlePopoverClose,
            elevation: 4,
            sx: {
              ml: 0.5,
              minWidth: 175,
              borderRadius: 1.5,
              border: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
              overflow: 'hidden',
            },
          }}
        >
          {/* Popover header */}
          <Box
            sx={{
              px: 1.5,
              py: 0.8,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              bgcolor: alpha(theme.palette.primary.main, 0.06),
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            }}
          >
            <Box sx={{ color: theme.palette.primary.main, display: 'flex', '& svg': { fontSize: '0.9rem' } }}>
              {item.icon}
            </Box>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                fontSize: '0.68rem',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                color: theme.palette.primary.main,
              }}
            >
              {item.title}
            </Typography>
          </Box>

          {/* Child items */}
          <Box sx={{ py: 0.4 }}>
            {item.children?.map((child) => {
              const isChildSelected =
                location.pathname === child.path ||
                !!child.menu_sub_urls?.includes(location.pathname);

              return (
                <MuiMenuItem
                  key={child.title}
                  selected={isChildSelected}
                  onClick={() => { handlePopoverClose(); navigate(child.path || ''); }}
                  sx={{
                    px: 1.5,
                    py: 0.7,
                    mx: 0.4,
                    borderRadius: 1,
                    fontSize: '0.82rem',
                    fontWeight: isChildSelected ? 700 : 500,
                    gap: 1,
                    color: isChildSelected
                      ? theme.palette.primary.main
                      : theme.palette.text.primary,
                    bgcolor: isChildSelected
                      ? alpha(theme.palette.primary.main, 0.09)
                      : 'transparent',
                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.06) },
                    '&.Mui-selected': { bgcolor: alpha(theme.palette.primary.main, 0.09) },
                    transition: 'all 0.15s ease',
                  }}
                >
                  {child.icon && (
                    <ListItemIcon sx={{ minWidth: 0, color: isChildSelected ? theme.palette.primary.main : theme.palette.text.secondary, '& svg': { fontSize: '0.9rem' } }}>
                      {child.icon}
                    </ListItemIcon>
                  )}
                  {child.title}
                </MuiMenuItem>
              );
            })}
          </Box>
        </Popover>
      </>
    );
  }

  return null;
};

export default SidebarMenuItem;