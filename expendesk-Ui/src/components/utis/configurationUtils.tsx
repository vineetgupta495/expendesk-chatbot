import { authService } from "../../services/api";

export const isConfigPropertyEnabled = (propertyName: string): boolean => {
    const config = authService.getConfigurationProperties();
  
    if (!Array.isArray(config)) {
      console.warn("Configuration properties not available or invalid:", config);
      return false;
    }
  
    return config.some(
      (prop: { property_name: string; is_enabled: string }) =>
        prop.property_name === propertyName && prop.is_enabled === 'Y'
    );
  };
  