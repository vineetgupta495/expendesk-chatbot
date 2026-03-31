export interface MenuSubItem {
  title: string;
  icon?: JSX.Element;
  path?: string;
  children?: MenuSubItem[];
  menu_sub_urls?:string[]
  display_seq?: number;
  menu_parent_id?: number
};

export interface MenuItem {
  title: string;
  icon?: JSX.Element;
  path?: string;
  children?: MenuSubItem[];
  menu_sub_urls?:string[]
};
