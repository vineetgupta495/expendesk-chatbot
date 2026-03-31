export interface MenuApiResponse {
  menu_id: number;
  menu_name: string | null;
  menu_url: string | null;
  access_type: string | null;
  menu_parent_id: number | null;
  icon: string;
  title: string;
  path: string | null;
  menu_sub_urls?: string[];
  children: MenuApiResponse[];
  display_seq: number;
  menu_languages: MenuLanguage[];
}

export interface MenuLanguage {
  language_id: number;
  language_code: string;
  language_name: string;
  menu_name: string;
}

import { GetMenuByRole } from '../../../server/api/getMenuByRoleId';
import { getIconComponent } from './GetIcon';
import { MenuItem } from '../../../intefaces/MenuItemInterface';

const MENU_CACHE_KEY = 'cached_menu_data';

const getLocalizedMenuName = (apiItem: MenuApiResponse): string => {
  const currentLanguage = localStorage.getItem('i18nextLng') || 'en';
  
  // If no translations available, return original title
  if (!apiItem.menu_languages || apiItem.menu_languages.length === 0) {
    return apiItem.title;
  }
  
  // Find the translation for the current language
  let translation = apiItem.menu_languages.find(
    lang => lang.language_code === currentLanguage
  );
  
  // If current language not found, try to find English as fallback
  if (!translation) {
    translation = apiItem.menu_languages.find(
      lang => lang.language_code === 'en'
    );
  }
  
  // If still no translation found, use the first available translation
  if (!translation && apiItem.menu_languages.length > 0) {
    translation = apiItem.menu_languages[0];
  }
  
  // Return the translated menu name, or fall back to title
  return translation?.menu_name || apiItem.title;
};

const transformMenuItem = (apiItem: MenuApiResponse): MenuItem => {
  // Sort children by display_seq before transforming
  const sortedChildren = (apiItem.children || []).sort((a, b) => a.display_seq - b.display_seq);
  
  const transformedItem = {
    title: getLocalizedMenuName(apiItem),
    icon: getIconComponent(apiItem.icon) || undefined,
    path: apiItem.path || '',
    // Transform sorted children recursively
    children: sortedChildren.map(child => transformMenuItem(child)),
    menu_sub_urls: apiItem.menu_sub_urls || [],
    display_seq: apiItem.display_seq
  };
  
  return transformedItem;
};

const saveMenuToCache = (role: string, menuData: MenuApiResponse[]) => {
  try {
    const cacheData = {
      roleId: role,
      menuData: menuData,
      timestamp: Date.now()
    };
    localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error saving menu to cache:', error);
  }
};

// ADD: Function to get cached menu data
const getCachedMenuData = (roleId: string): MenuApiResponse[] | null => {
  try {
    const cached = localStorage.getItem(MENU_CACHE_KEY);
    if (!cached) return null;
    
    const parsedCache = JSON.parse(cached);
    // Check if it's for the same role
    if (parsedCache.roleId === roleId) {
      return parsedCache.menuData;
    }
  } catch (error) {
    console.error('Error reading cached menu data:', error);
  }
  return null;
};

// ADD: Function to transform cached data with current language
export const getTransformedMenuFromCache = (roleId: string): MenuItem[] => {
  const cachedData = getCachedMenuData(roleId);
  if (!cachedData) {
    return [];
  }
  
  const sortedMenus = cachedData.sort((a: MenuApiResponse, b: MenuApiResponse) => a.display_seq - b.display_seq);
  return sortedMenus.map((item: MenuApiResponse) => transformMenuItem(item));
};

export const getMenuByRole = async (role: string): Promise<MenuItem[]> => {
  try {
    const role_id = parseInt(role);
    const response = await GetMenuByRole(role_id);
    const menuData = response.data || [];
    
    // Save the raw API response to cache
    saveMenuToCache(role, menuData);
    
    const sortedmenus = menuData.sort((a: MenuApiResponse, b: MenuApiResponse) => a.display_seq - b.display_seq);
    const transformedItems = sortedmenus.map((item: MenuApiResponse) => {
      const transformed = transformMenuItem(item);
      return transformed;
    });
  
    return transformedItems;
   
  } catch (error) {
    console.error('Error fetching menu items:', error);
    return [];
  }
};

// ADD: Optional utility functions
export const clearMenuCache = (): void => {
  try {
    localStorage.removeItem(MENU_CACHE_KEY);
  } catch (error) {
    console.error('Error clearing menu cache:', error);
  }
};

export const hasMenuCache = (roleId: string): boolean => {
  return getCachedMenuData(roleId) !== null;
};
