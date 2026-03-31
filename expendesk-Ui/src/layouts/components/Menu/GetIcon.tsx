import React, { useState, useEffect } from 'react';

const iconCache = new Map<string, React.ComponentType>();

let muiIconsLibrary: any = null;
const loadMuiIcons = async () => {
  if (!muiIconsLibrary) {
    muiIconsLibrary = await import('@mui/icons-material');
  }
  return muiIconsLibrary;
};

const DynamicIcon: React.FC<{ iconName: string }> = ({ iconName }) => {
  const [IconComponent, setIconComponent] = useState<React.ComponentType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (iconCache.has(iconName)) {
      setIconComponent(iconCache.get(iconName)!);
      setLoading(false);
      return;
    }

    const loadIcon = async () => {
      try {
        setLoading(true);
        setError(false);
        
        const muiIcons = await loadMuiIcons();
        
        const ImportedIcon = muiIcons[iconName];
        
        iconCache.set(iconName, ImportedIcon);
        setIconComponent(() => ImportedIcon);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (iconName) {
      loadIcon();
    } else {
      setLoading(false);
    }
  }, [iconName]);

  // Show loading state
  if (loading) {
    return (
      <div 
        style={{ 
          width: 24, 
          height: 24, 
          backgroundColor: '#f5f5f5',
          borderRadius: '4px',
          display: 'inline-block',
          border: '1px solid #e0e0e0'
        }} 
        title={`Loading ${iconName}...`}
      />
    );
  }

  // Show error state
  if (error || !IconComponent) {
    return (
      <div 
        style={{ 
          width: 24, 
          height: 24, 
          backgroundColor: '#ffebee',
          borderRadius: '4px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          color: '#c62828',
          border: '1px solid #ef5350'
        }} 
        title={`Icon "${iconName}" not found`}
      >
        ?
      </div>
    );
  }

  return IconComponent ? React.createElement(IconComponent) : null;
};

export const getIconComponent = (iconName: string) => {
  if (!iconName) {
    return null;
  }
  
  return <DynamicIcon iconName={iconName} />;
};
